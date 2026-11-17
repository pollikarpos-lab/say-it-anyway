// Бекенд-проксі на Cloudflare Workers.
//
// Єдина причина, чому він існує: ключ OpenAI не можна класти в браузер.
// Тут ключ читається зі сховища секретів Cloudflare (env.OPENAI_API_KEY) і
// ніколи не потрапляє ні у відповідь, ні в лог, ні в код.
//
// Цей же Worker роздає статичний сайт: усе, що не починається з /api/,
// обслуговують assets із wrangler.jsonc. Тому фронтенд і бекенд на одному
// домені — без CORS і без окремого сервера.

import { buildMessages, parseAnalysis, extractText, buildRequestBody } from './prompt.js';
import { filterAiOutput, detectCrisis } from '../src/lib/safety.js';
import { EVENTS, ALLOWED_PROPS } from '../src/lib/analytics.js';
import { statsPage } from './stats.js';
import {
  ensureQuotaTable, countAndCheck, sweepQuota,
  aiEnabled, perUserLimitsEnabled, globalDayCap, LIMITS,
} from './ratelimit.js';
import {
  mintPass, verifyPass, validId, passOf,
  ensureRevokedTable, isRevoked, revoke, unrevoke,
} from './access.js';
import {
  ensureProgressTable, loadProgress, saveProgress, deleteProgress, MAX_PROGRESS_BYTES,
} from './progress.js';

const OPENAI = 'https://api.openai.com/v1';

// Моделі задаються змінними середовища, щоб їх можна було змінити в
// інтерфейсі Cloudflare, не чіпаючи код і не чекаючи на нову збірку.
//
// Чому це важливо саме тут: назви моделей змінюються швидше, ніж
// оновлюються мої знання. Значення за замовчуванням узяті зі списку
// моделей у самому акаунті власника (19.09.2026). Якщо OpenAI їх
// перейменує — вписати нову назву буде питанням однієї хвилини.
const DEFAULT_STT_MODEL = 'whisper-1';
const DEFAULT_LLM_MODEL = 'gpt-5.4-mini';

// Шлях до розпізнавання теж винесено в env. Причина конкретна: у списку
// дозволів акаунта (19.09.2026) є рядок для /v1/audio/speech, але немає
// для /v1/audio/transcriptions. Тобто адреса могла змінитися відтоді, як
// я її вивчив. Якщо так — це правиться змінною STT_PATH в інтерфейсі
// Cloudflare, без зміни коду й без нової збірки.
const DEFAULT_STT_PATH = '/audio/transcriptions';

// За замовчуванням — новіший /responses: у списку дозволів акаунта
// (19.09.2026) рядок Chat completions неактивний, а Responses доступний.
// Обидва інтерфейси підтримані, форма запиту й розбір відповіді
// добираються за шляхом. Якщо вгадано неправильно — правиться змінною
// LLM_PATH, без коду й без нової збірки.
const DEFAULT_LLM_PATH = '/responses';

// Межі — це не оптимізація, а захист гаманця. Ендпоінт публічний, і за
// кожен запит платить власник ключа. Місячний ліміт в OpenAI лишається
// головним запобіжником, а це — перший бар'єр.
// Whisper рахує гроші за СЕКУНДИ звуку, а не за байти, тож ця межа — не
// про витрати, а проти зловживання. Справжнє обмеження тривалості стоїть
// на клієнті (maxRecordingMs уроку). Два мегабайти були розраховані рівно
// на хвилину — і день-монолог, який обіцяє півтори, впирався б у них
// після того, як людина вже все сказала. Найгірший момент для відмови.
const MAX_AUDIO_BYTES = 8 * 1024 * 1024;
const MAX_TRANSCRIPT_CHARS = 2000;
const MAX_EVENTS_PER_REQUEST = 100;

/**
 * Запит назовні з таймаутом.
 *
 * Без нього зависання в OpenAI тримало б Worker до платформної межі, а
 * людина сиділа б перед крутилкою, не розуміючи, чи варто чекати.
 * Таймаут перетворює невизначеність на зрозумілу відмову.
 */
const UPSTREAM_TIMEOUT_MS = 45_000;

async function fetchUpstream(url, opts, ms = UPSTREAM_TIMEOUT_MS) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

/**
 * Який це контейнер — за першими байтами, а не за словом клієнта.
 *
 * Навіщо. OpenAI визначає формат за РОЗШИРЕННЯМ імені файла, а Worker
 * надсилав усе як `answer.webm`. Safari на iPhone пише mp4 — тобто ми
 * підписували його чужим розширенням і сподівалися, що пройде.
 *
 * Невідомий контейнер не відхиляється: краще спробувати й отримати
 * зрозумілу відмову від OpenAI, ніж не пустити людину з браузером, про
 * який ми не подумали.
 */
export function audioExtension(head) {
  const b = new Uint8Array(head || []);
  const ascii = (i, s) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return 'webm';
  if (ascii(4, 'ftyp')) return 'mp4';
  if (ascii(0, 'OggS')) return 'ogg';
  if (ascii(0, 'RIFF')) return 'wav';
  if (ascii(0, 'ID3') || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) return 'mp3';
  return '';
}

/** Найменший запис, у якому взагалі може бути мовлення. */
const MIN_AUDIO_BYTES = 1024;

/** Скільки цільових конструкцій може бути в уроці. У нас їх завжди три. */
const MAX_TARGETS = 6;

/** Рівні, які розуміє промпт. Усе інше — підміна. */
const LEVELS = new Set(['A1-A2', 'A2-B1', 'B1-B2']);

/**
 * Доступ власника: ключ із адреси АБО з cookie.
 *
 * A10 з аудиту: ключ у рядку адреси осідає в історії браузера, у
 * журналах проксі й у будь-якому скопійованому посиланні. Прибрати його
 * з адреси зовсім не можна — власник має якось увійти першого разу, — але
 * можна зробити так, щоб він там не лишався: при збігу ключ переїжджає в
 * cookie (HttpOnly, недосяжний для скриптів), а адреса очищується
 * переадресацією.
 */
const OWNER_COOKIE = 'sia_owner';

export function cookieValue(request, name) {
  const raw = request.headers.get('cookie') || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k !== name) continue;
    const val = v.join('=');
    // Значення кодоване: заголовки HTTP приймають лише байти 0–255, і
    // ключ із кирилицею інакше взагалі неможливо покласти в cookie.
    try { return decodeURIComponent(val); } catch { return val; }
  }
  return '';
}

function ownerKeyFrom(request, url) {
  return { fromUrl: url.searchParams.get('key') || '', fromCookie: cookieValue(request, OWNER_COOKIE) };
}

/** Переадресація, яка ховає ключ у cookie й чистить адресу. */
function adoptOwnerKey(url, key) {
  const clean = new URL(url.toString());
  clean.searchParams.delete('key');
  return new Response('', {
    status: 302,
    headers: {
      location: clean.pathname + (clean.search || ''),
      'set-cookie': `${OWNER_COOKIE}=${encodeURIComponent(key)}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`,
      'cache-control': 'no-store',
    },
  });
}

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status, headers: { 'content-type': 'application/json; charset=utf-8' },
  });

/** Помилка для клієнта: без подробиць від постачальника й без тексту користувача. */
const fail = (code, message, status = 400) => json({ error: code, message }, status);

/** Запити приймаються лише зі свого ж сайту. Не панацея, але відсікає просте зловживання. */
function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;                       // прямий запит без Origin — напр. з самої сторінки
  try { return new URL(origin).host === new URL(request.url).host; }
  catch { return false; }
}

async function handleStt(request, env) {
  if (!env.OPENAI_API_KEY) return fail('no_key', 'Ключ не налаштований на сервері.', 503);

  const form = await request.formData();
  const audio = form.get('audio');
  if (!audio || typeof audio === 'string') return fail('no_audio', 'Аудіо не надійшло.');
  if (audio.size > MAX_AUDIO_BYTES) return fail('too_long', 'Запис задовгий.', 413);
  if (audio.size < MIN_AUDIO_BYTES) return fail('too_short', 'У записі немає звуку.', 400);

  // Ім'я файла визначає формат для OpenAI, тому воно береться з самих
  // байтів. Safari на iPhone пише mp4, а не webm.
  let ext = 'webm';
  try {
    ext = audioExtension(await audio.slice(0, 16).arrayBuffer()) || 'webm';
  } catch { /* не вдалося зазирнути — лишаємо webm */ }

  const out = new FormData();
  out.append('file', audio, 'answer.' + ext);
  out.append('model', env.STT_MODEL || DEFAULT_STT_MODEL);
  out.append('language', String(form.get('lang') || 'en'));

  let res;
  try {
    res = await fetchUpstream(`${OPENAI}${env.STT_PATH || DEFAULT_STT_PATH}`, {
      method: 'POST',
      headers: { authorization: `Bearer ${env.OPENAI_API_KEY}` },
      body: out,
    });
  } catch (err) {
    const timedOut = err && err.name === 'AbortError';
    console.error('stt_upstream_unreachable', timedOut ? 'timeout' : (err && err.name) || 'unknown');
    return fail(timedOut ? 'stt_timeout' : 'stt_failed',
      timedOut ? 'Розпізнавання не відповіло вчасно. Спробуй ще раз.' : 'Не вдалося розпізнати запис.', 504);
  }
  if (!res.ok) {
    // Статус — так, тіло відповіді — ні: у ньому бувають фрагменти запиту.
    console.error('stt_upstream_failed', res.status);
    if (res.status === 404) {
      console.error('stt_endpoint_unknown', env.STT_PATH || DEFAULT_STT_PATH, env.STT_MODEL || DEFAULT_STT_MODEL);
      return fail('bad_stt', 'Розпізнавання не знайдене — перевірте адресу й назву моделі в налаштуваннях.', 502);
    }
    if (res.status === 401 || res.status === 403) {
      console.error('stt_forbidden', res.status);
      return fail('stt_forbidden', 'Ключ не має дозволу на розпізнавання мовлення.', 502);
    }
    // 429 на акаунті з лімітом витрат майже завжди означає одне: гроші
    // скінчилися. Це не збій, який мине сам, і людині не можна казати
    // «спробуйте ще раз» — повтор не допоможе. Окремий код, щоб і в
    // статистиці це не губилося серед інших падінь.
    if (res.status === 429) {
      console.error('stt_quota', res.status);
      return fail('quota', 'Розпізнавання тимчасово вимкнене: вичерпано ліміт на нашому боці.', 503);
    }
    return fail('stt_failed', 'Не вдалося розпізнати запис.', 502);
  }
  const data = await res.json();
  const text = String(data.text || '').trim();
  if (!text) return fail('stt_empty', 'У записі не почуто мовлення.', 422);

  return json({ text, confidence: 'unknown' });
}

async function handleAnalyze(request, env) {
  if (!env.OPENAI_API_KEY) return fail('no_key', 'Ключ не налаштований на сервері.', 503);

  const body = await request.json().catch(() => null);
  const transcript = String((body && body.transcript) || '').trim();
  if (!transcript) return fail('no_text', 'Немає тексту для розбору.');
  if (transcript.length > MAX_TRANSCRIPT_CHARS) return fail('too_long', 'Текст задовгий.', 413);

  // КРИЗОВИЙ ШЛЮЗ НА СЕРВЕРІ.
  //
  // Та сама перевірка стоїть на клієнті й спрацьовує раніше. Ця —
  // друга, і вона не зайва: клієнт це чужий браузер, його можна
  // підмінити або просто звернутися до адреси напряму. Відповідь
  // людини в кризі не має потрапити в мовну модель за жодних обставин.
  //
  // Текст сюди в лог не пишеться — ні в якому вигляді.
  if (detectCrisis(transcript).crisis) {
    console.error('crisis_blocked');
    return fail('crisis', 'Ця відповідь не розбирається.', 422);
  }

  // Усе, що приходить від клієнта, їде в промпт — отже мусить мати
  // перевірену форму. Клієнт це чужий браузер: сюди можна надіслати
  // сотню «цілей» по кілобайту кожна й роздути запит у платну модель.
  const targets = (Array.isArray(body.targets) ? body.targets : [])
    .filter(t => t && typeof t.id === 'string' && typeof t.en === 'string')
    .slice(0, MAX_TARGETS)
    .map(t => ({ id: t.id.slice(0, 40), en: t.en.slice(0, 120) }));

  const level = LEVELS.has(String(body.level || '')) ? String(body.level) : 'A2-B1';
  const messages = buildMessages({ transcript, targets, level });

  const path = env.LLM_PATH || DEFAULT_LLM_PATH;
  let res;
  try {
    res = await fetchUpstream(`${OPENAI}${path}`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.OPENAI_API_KEY}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify(buildRequestBody({
        path,
        model: env.LLM_MODEL || DEFAULT_LLM_MODEL,
        messages,
      })),
    });
  } catch (err) {
    const timedOut = err && err.name === 'AbortError';
    console.error('llm_upstream_unreachable', timedOut ? 'timeout' : (err && err.name) || 'unknown');
    // Людина від цього не лишається ні з чим: клієнт перейде на розбір
    // за правилами й підпише його як такий.
    return fail(timedOut ? 'llm_timeout' : 'analyze_failed',
      timedOut ? 'Розбір не відповів вчасно.' : 'Розбір не вдався.', 504);
  }
  if (!res.ok) {
    console.error('llm_upstream_failed', res.status);
    // 404 від OpenAI на цьому шляху майже завжди означає одне: моделі з
    // такою назвою немає. Це помилка налаштування, а не збій, і вона має
    // читатися в логах одразу, без здогадок.
    if (res.status === 404) {
      console.error('llm_endpoint_or_model_unknown', path, env.LLM_MODEL || DEFAULT_LLM_MODEL);
      return fail('bad_model', 'Модель або адреса розбору не знайдені — перевірте LLM_PATH і LLM_MODEL.', 502);
    }
    if (res.status === 401 || res.status === 403) {
      console.error('llm_forbidden', res.status, path);
      return fail('llm_forbidden', 'Ключ не має дозволу на цей спосіб розбору.', 502);
    }
    if (res.status === 429) {
      console.error('llm_quota', res.status);
      return fail('quota', 'Розбір тимчасово вимкнений: вичерпано ліміт на нашому боці.', 503);
    }
    return fail('analyze_failed', 'Розбір не вдався.', 502);
  }

  const data = await res.json();
  const content = extractText(data);
  if (!content) {
    console.error('llm_empty_response', path);
    return fail('analyze_failed', 'Розбір не вдався.', 502);
  }

  let parsed;
  try {
    parsed = parseAnalysis(content, { transcript, targets });
  } catch (err) {
    console.error('llm_bad_shape', (err && err.message) || 'unknown');
    return fail('analyze_failed', 'Розбір не вдався.', 502);
  }

  // Перевірка на ВИХОДІ, а не прохання в промпті. Те, що не пройшло, не
  // показується взагалі — ні користувачеві, ні в обхід.
  //
  // Перевіряється САМЕ СКАЗАНЕ МОДЕЛЛЮ, включно з поясненнями правок.
  // Раніше дивилися тільки на підсумковий improved, і це давало дві
  // дірки: захист сенсу міг підмінити текст до перевірки, а проповідь у
  // полі «чому» не читав ніхто взагалі.
  const toCheck = [parsed.modelImproved, parsed.improved]
    .concat(parsed.modelWhy || [])
    .concat((parsed.corrections || []).map(c => c.why));
  for (const piece of toCheck) {
    if (!piece) continue;
    const safe = filterAiOutput(piece);
    if (!safe.ok) {
      console.error('llm_blocked', safe.violations.map(v => v.why).join('; '));
      return fail('blocked', 'Відповідь помічника не пройшла перевірку безпеки.', 422);
    }
  }

  return json({
    corrections: parsed.corrections,
    improved: parsed.improved,
    usedTargets: parsed.usedTargets,
    totalFound: parsed.totalFound,
    meaningFallback: parsed.meaningFallback,
  });
}


/* ───────── прогрес ─────────
   Ключ — ідентифікатор перепустки. Що саме сюди приїжджає, вирішує
   src/lib/sync-shape.js на клієнті: власних речень людини тут немає,
   якщо вона окремо цього не дозволила. */

async function handleProgressGet(env, passId) {
  try {
    await ensureProgressTable(env.DB);
    const { data, at } = await loadProgress(env.DB, passId);
    return json({ data, at });
  } catch (err) {
    console.error('progress_get_failed', (err && err.name) || 'unknown');
    return fail('sync_off', 'Збереження прогресу зараз недоступне.', 503);
  }
}

async function handleProgressPut(request, env, passId) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body.data !== 'object' || body.data === null) {
    return fail('no_data', 'Немає що зберігати.', 400);
  }
  try {
    await ensureProgressTable(env.DB);
    const { at } = await saveProgress(env.DB, passId, body.data);
    return json({ ok: true, at });
  } catch (err) {
    if (err && err.code === 'too_big') {
      console.error('progress_too_big');
      return fail('too_big', 'Знімок прогресу завеликий.', 413);
    }
    console.error('progress_put_failed', (err && err.name) || 'unknown');
    return fail('sync_off', 'Збереження прогресу зараз недоступне.', 503);
  }
}

async function handleProgressDelete(env, passId) {
  // Без цього маршруту «видалити всі дані» було б напівправдою: на
  // пристрої чисто, а на сервері лежить тиждень людини.
  try {
    await ensureProgressTable(env.DB);
    await deleteProgress(env.DB, passId);
    return json({ ok: true });
  } catch (err) {
    console.error('progress_delete_failed', (err && err.name) || 'unknown');
    return fail('sync_off', 'Не вдалося стерти прогрес на сервері.', 503);
  }
}

/* ───────── аналітика ─────────
   Той самий білий список, що й на клієнті, повторений тут. Не з
   недовіри до свого ж коду, а тому, що клієнт — це чужий браузер:
   підмінити його може будь-хто, і тоді єдиною перепоною лишається
   сервер. Вільного тексту в базі не має бути за жодних обставин. */

const esc = (s) => String(s).replace(/[&<>"]/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function ensureTable(db) {
  await db.exec(
    'CREATE TABLE IF NOT EXISTS events (' +
    'id INTEGER PRIMARY KEY AUTOINCREMENT, ' +
    'device TEXT NOT NULL, name TEXT NOT NULL, day INTEGER, ' +
    'props TEXT, at INTEGER NOT NULL, received INTEGER NOT NULL)'
  );
}

/** Лишає з події тільки те, що дозволено. Решту мовчки відкидає. */
export function sanitizeEvent(ev) {
  if (!ev || typeof ev !== 'object') return null;
  if (!EVENTS.includes(ev.name)) return null;
  const props = {};
  for (const [k, v] of Object.entries(ev)) {
    if (k === 'name' || k === 'at') continue;
    if (!ALLOWED_PROPS.has(k)) continue;
    if (typeof v === 'string' && v.length > 40) continue;
    if (typeof v === 'object') continue;
    props[k] = v;
  }
  const at = Number(ev.at);
  return {
    name: ev.name,
    day: Number.isFinite(Number(props.day)) ? Number(props.day) : null,
    props,
    at: Number.isFinite(at) ? at : Date.now(),
  };
}

async function handleEvents(request, env) {
  if (!env.DB) return fail('no_db', 'Сховище подій не налаштоване.', 503);

  const body = await request.json().catch(() => null);
  const device = String((body && body.device) || '').slice(0, 64);
  const list = Array.isArray(body && body.events) ? body.events : [];
  if (!device || !list.length) return fail('no_events', 'Порожній запит.');
  if (list.length > MAX_EVENTS_PER_REQUEST) return fail('too_many', 'Забагато подій.', 413);

  const clean = list.map(sanitizeEvent).filter(Boolean);
  if (!clean.length) return json({ stored: 0, skipped: list.length });

  await ensureTable(env.DB);
  const now = Date.now();
  const stmt = env.DB.prepare(
    'INSERT INTO events (device, name, day, props, at, received) VALUES (?, ?, ?, ?, ?, ?)'
  );
  await env.DB.batch(clean.map(e =>
    stmt.bind(device, e.name, e.day, JSON.stringify(e.props), e.at, now)
  ));

  return json({ stored: clean.length, skipped: list.length - clean.length });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Сторінка статистики для власника. Закрита ключем: інакше будь-хто
    // за посиланням бачив би, скільки людей і де відвалюється.
    if (url.pathname === '/stats') {
      if (!env.DB) return fail('no_db', 'Сховище подій не налаштоване.', 503);
      if (!env.STATS_KEY) return new Response('Статистика не налаштована.', { status: 503 });
      const { fromUrl, fromCookie } = ownerKeyFrom(request, url);
      // Ключ прийшов адресою — переносимо в cookie й чистимо адресу.
      if (fromUrl && fromUrl === env.STATS_KEY) return adoptOwnerKey(url, env.STATS_KEY);
      if (fromCookie !== env.STATS_KEY) {
        return new Response('Потрібен ключ: /stats?key=…', { status: 401 });
      }
      // Таблиця створюється тут теж, а не лише при першій події. Інакше
      // власник, який відкрив статистику ДО того, як прийшов перший
      // користувач, отримував виняток «no such table: events» — і бачив
      // не порожню воронку, а сторінку помилки Cloudflare.
      try {
        await ensureTable(env.DB);
        return new Response(await statsPage(env), {
          headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
        });
      } catch (e) {
        // Це сторінка, яку відкривають САМЕ тоді, коли щось не так. Вона не
        // має права падати платформною помилкою: з «Error 1101» не видно
        // нічого, а з цим рядком видно, що саме зламалося.
        console.error('stats_failed', String((e && e.message) || e));
        return new Response(
          'Статистика недоступна: ' + esc(String((e && e.message) || e)),
          { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
    }

    // Перепустки для закритого пілоту. GET і в браузері — щоб власник
    // міг видати посилання, не відкриваючи термінал. Захищено тим самим
    // ключем, що й статистика.
    if (url.pathname === '/invite' || url.pathname === '/revoke' || url.pathname === '/unrevoke') {
      if (!env.STATS_KEY) return new Response('Не налаштовано.', { status: 503 });
      const { fromUrl, fromCookie } = ownerKeyFrom(request, url);
      if (fromUrl && fromUrl === env.STATS_KEY) return adoptOwnerKey(url, env.STATS_KEY);
      if (fromCookie !== env.STATS_KEY) {
        return new Response('Потрібен ключ.', { status: 401 });
      }
      if (!env.INVITE_SECRET) return fail('no_secret', 'Не налаштований INVITE_SECRET.', 503);
      const id = url.searchParams.get('id') || '';
      if (!validId(id)) return fail('bad_id', 'id має бути з літер, цифр, _ або - (до 32 символів).', 400);
      try {
        if (url.pathname === '/invite') {
          const days = Number(url.searchParams.get('days') || 60);
          const pass = await mintPass(env.INVITE_SECRET, id, days);
          const link = `${url.origin}/?pass=${encodeURIComponent(pass)}`;
          return json({ id, days, link });
        }
        if (!env.DB) return fail('no_db', 'Сховище не налаштоване.', 503);
        await ensureRevokedTable(env.DB);
        if (url.pathname === '/revoke') { await revoke(env.DB, id); return json({ id, revoked: true }); }
        await unrevoke(env.DB, id);
        return json({ id, revoked: false });
      } catch (e) {
        console.error('invite_failed', (e && e.name) || 'unknown');
        return fail('invite_failed', 'Не вдалося. Подробиці в логах.', 500);
      }
    }

    if (!url.pathname.startsWith('/api/')) {
      // Усе інше — статичний сайт. assets налаштовані у wrangler.jsonc.
      return env.ASSETS.fetch(request);
    }
    if (request.method !== 'POST') return fail('method', 'Тільки POST.', 405);
    if (!sameOrigin(request)) return fail('origin', 'Запит з чужого джерела.', 403);

    // ШЛЮЗ ПЕРЕД ПЛАТНИМИ ЗАПИТАМИ.
    //
    // Події аналітики через нього не йдуть: вони нічого не коштують, а
    // їхня втрата зробила б статистику сліпою саме тоді, коли щось пішло
    // не так.
    //
    // Порядок перевірок — від найдешевшої до найдорожчої, і кожна з них
    // при сумніві ЗАКРИВАЄ доступ. Безкоштовна частина застосунку від
    // цього не страждає: вона взагалі не ходить на сервер.
    const costly = url.pathname === '/api/stt' || url.pathname === '/api/analyze';
    const syncing = url.pathname.startsWith('/api/progress/');

    // Прогрес теж вимагає перепустки — вона ж і є ключем, за яким він
    // зберігається. Але далі шляхи розходяться: платний запит при
    // сумніві блокується, а синхронізація просто не відбувається.
    // Збій сховища прогресу не має права зупинити урок.
    let syncPassId = null;
    if (syncing) {
      if (!env.INVITE_SECRET || !env.DB) return fail('sync_off', 'Збереження прогресу зараз недоступне.', 503);
      const p = await verifyPass(env.INVITE_SECRET, passOf(request));
      if (!p.ok) return fail('no_pass', 'Потрібна перепустка.', 403);
      syncPassId = p.id;
      try {
        await ensureRevokedTable(env.DB);
        if (await isRevoked(env.DB, syncPassId)) return fail('no_pass', 'Ця перепустка більше не діє.', 403);
        const gate = await countAndCheck(env.DB, 'sync:' + syncPassId, {
          limits: { perMinute: 20, perHour: 300, perDay: 2000 },
          countGlobal: false,
        });
        if (!gate.ok) return fail('rate_limited', 'Забагато збережень за короткий час.', 429);
      } catch (err) {
        console.error('sync_storage_failed', (err && err.name) || 'unknown');
        return fail('sync_off', 'Збереження прогресу зараз недоступне.', 503);
      }
    }

    if (costly) {
      // 1. Аварійний вимикач. Одна змінна — і витрати спиняються, а
      //    застосунок далі працює на правилах.
      if (!aiEnabled(env)) {
        return fail('ai_off', 'Розбір із AI тимчасово вимкнений. Урок працює далі — перевірка буде за правилами.', 503);
      }

      // 2. Перепустка. Без секрету для підпису перевірити її неможливо,
      //    а отже платити не можна: fail-closed починається тут.
      if (!env.INVITE_SECRET) {
        console.error('access_no_secret');
        return fail('ai_unavailable', 'Доступ до AI зараз не налаштований. Урок працює далі.', 503);
      }
      const pass = await verifyPass(env.INVITE_SECRET, passOf(request));
      if (!pass.ok) {
        console.error('access_denied', pass.reason);
        return fail('no_pass',
          'Розбір із AI доступний учасникам закритого тесту. Урок працює далі — перевірка буде за правилами.', 403);
      }

      // 3. Сховище. Без нього не перевірити ні погашення перепустки, ні
      //    квоти — тобто неможливо сказати, чи цей запит оплачений.
      if (!env.DB) {
        console.error('access_no_db');
        return fail('ai_unavailable', 'Облік доступу тимчасово недоступний, тому AI вимкнено. Урок працює далі.', 503);
      }

      try {
        await ensureRevokedTable(env.DB);
        await ensureQuotaTable(env.DB);
        if (await isRevoked(env.DB, pass.id)) {
          console.error('access_revoked', pass.id);
          return fail('no_pass', 'Ця перепустка більше не діє.', 403);
        }
        const gate = await countAndCheck(env.DB, pass.id, {
          limits: LIMITS,
          globalDay: globalDayCap(env),
          perUser: perUserLimitsEnabled(env),
        });
        if (!gate.ok) {
          console.error('rate_limited', gate.scope, gate.used, gate.limit);
          return gate.scope === 'global'
            ? fail('global_cap', 'Денна межа витрат на AI вичерпана. Урок працює далі — перевірка буде за правилами.', 429)
            : fail('rate_limited', 'Забагато запитів за короткий час. Спробуй трохи пізніше.', 429);
        }
        if (Math.random() < 0.02) await sweepQuota(env.DB);
      } catch (err) {
        // ПОМИЛКА ОБЛІКУ БЛОКУЄ ПЛАТНИЙ ЗАПИТ. Раніше було навпаки, і
        // це визнано помилкою: при відкритому платному ендпоінті збій
        // обліку означав витрати без стелі.
        console.error('access_storage_failed', (err && err.name) || 'unknown');
        return fail('ai_unavailable', 'Облік доступу тимчасово недоступний, тому AI вимкнено. Урок працює далі.', 503);
      }
    }

    try {
      if (url.pathname === '/api/stt') return await handleStt(request, env);
      if (url.pathname === '/api/analyze') return await handleAnalyze(request, env);
      if (url.pathname === '/api/events') return await handleEvents(request, env);
      if (url.pathname === '/api/progress/get') return await handleProgressGet(env, syncPassId);
      if (url.pathname === '/api/progress/put') return await handleProgressPut(request, env, syncPassId);
      if (url.pathname === '/api/progress/delete') return await handleProgressDelete(env, syncPassId);
      return fail('not_found', 'Немає такого методу.', 404);
    } catch (err) {
      // Текст користувача в лог не пишеться ніколи — тільки тип помилки.
      console.error('worker_error', (err && err.name) || 'unknown');
      return fail('server', 'Внутрішня помилка.', 500);
    }
  },
};
