// Перевірки бекенд-проксі. Мережа підставна: жодного справжнього запиту
// в OpenAI, жодних витрат. Перевіряється те, що має триматися незалежно
// від того, що поверне модель.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMessages, parseAnalysis, extractText, buildRequestBody } from '../worker/prompt.js';

const { default: worker } = await import('../worker/index.js');

import { mintPass } from '../worker/access.js';

/**
 * Підставне сховище під нові квоти. Розуміє рівно те, що треба воркеру:
 * CREATE TABLE, атомарний UPSERT ... RETURNING, перевірку погашення й
 * видалення. Усе в пам'яті, жодної справжньої D1.
 */
export function fakeQuotaDb({ revoked = [] } = {}) {
  const counters = new Map();
  const gone = new Set(revoked);
  const mk = (sql) => ({
    bind(...args) {
      return {
        async first() {
          if (/FROM revoked/.test(sql)) return gone.has(args[0]) ? { x: 1 } : null;
          return null;
        },
        async run() {
          if (/INSERT OR REPLACE INTO revoked/.test(sql)) gone.add(args[0]);
          if (/DELETE FROM revoked/.test(sql)) gone.delete(args[0]);
          return { success: true };
        },
        __sql: sql, __args: args,
      };
    },
  });
  return {
    async exec() {},
    prepare: mk,
    async batch(stmts) {
      return stmts.map((st) => {
        const [who, bucket] = st.__args;
        const k = who + '|' + bucket;
        const n = (counters.get(k) || 0) + 1;
        counters.set(k, n);
        return { results: [{ n }] };
      });
    },
    __counters: counters,
    __gone: gone,
  };
}

const SECRET = 'секрет-для-тестів';
// Чинна перепустка для тестів, які перевіряють НЕ доступ, а поведінку
// розбору. Особисті квоти в ENV вимкнені (LIMITS_OFF), щоб десятки
// викликів у наборі не впиралися в хвилинну межу; доступ і глобальна
// стеля цим вимикачем НЕ знімаються — це перевіряється окремо.
const PASS = await mintPass(SECRET, 'tester', 30);

const ENV = {
  OPENAI_API_KEY: 'sk-підставний',
  ASSETS: { fetch: () => new Response('site') },
  INVITE_SECRET: SECRET,
  STATS_KEY: 'ключ-власника',
  LIMITS_OFF: '1',
  AI_DAILY_CAP: '1000000',
  DB: fakeQuotaDb(),
};
const post = (path, body, headers = {}) =>
  new Request('https://example.com' + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-sia-pass': PASS, ...headers },
    body: JSON.stringify(body),
  });
const get = (path) => new Request('https://example.com' + path, { method: 'GET' });
/** Запит власника ПІСЛЯ входу: ключ уже лежить у cookie, в адресі його немає. */
const asOwner = (path, key = 'ключ-власника') =>
  new Request('https://example.com' + path, {
    method: 'GET',
    // Кодування обов'язкове: у заголовок лізуть лише байти 0–255, тож
    // кириличний ключ без нього не передати. Саме тому ключі в тестах
    // навмисно кириличні — щоб це не зламалося непомітно.
    headers: { cookie: 'sia_owner=' + encodeURIComponent(key) },
  });


/** Правдоподібний запис: магічні байти WebM і достатній розмір.
 *  Однобайтовий блоб тепер відсікається на сервері як «немає звуку». */
function fakeWebm(bytes = 2048) {
  const a = new Uint8Array(bytes);
  a.set([0x1a, 0x45, 0xdf, 0xa3], 0);
  return new Blob([a], { type: 'audio/webm' });
}

/** Підставляє відповідь OpenAI на час одного виклику. */
async function withUpstream(reply, fn) {
  const real = globalThis.fetch;
  globalThis.fetch = async () => reply();
  const quiet = console.error; console.error = () => {};
  try { return await fn(); }
  finally { globalThis.fetch = real; console.error = quiet; }
}
// Підставна відповідь у формі /v1/responses — саме її тепер питає Worker.
const llmReply = (content) => () => new Response(JSON.stringify({
  output: [{ type: 'message', content: [{ type: 'output_text', text: content }] }],
}), { status: 200, headers: { 'content-type': 'application/json' } });

test('без ключа сервер каже про це прямо, а не вдає розбір', async () => {
  const res = await worker.fetch(post('/api/analyze', { transcript: 'I worried.' }), { ...ENV, OPENAI_API_KEY: '' });
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error, 'no_key');
});

test('порожній текст не йде в модель', async () => {
  const res = await worker.fetch(post('/api/analyze', { transcript: '   ' }), ENV);
  assert.equal(res.status, 400);
});

test('задовгий текст відсікається до звернення в OpenAI', async () => {
  const res = await worker.fetch(post('/api/analyze', { transcript: 'a'.repeat(2001) }), ENV);
  assert.equal(res.status, 413);
});

test('запит із чужого сайту відхиляється', async () => {
  const res = await worker.fetch(post('/api/analyze', { transcript: 'hi' }, { origin: 'https://evil.example' }), ENV);
  assert.equal(res.status, 403);
});

test('нормальний розбір проходить і ріжеться до трьох правок', async () => {
  const many = Array.from({ length: 6 }, (_, i) => ({ kind: 'grammar', before: 'a' + i, after: 'b' + i, why: 'бо так' }));
  const res = await withUpstream(llmReply(JSON.stringify({
    corrections: many, improved: 'I am worried about my father.', usedTargets: ['worried'], totalFound: 6,
  })), () => worker.fetch(post('/api/analyze', {
    transcript: 'I worried about my father.', targets: [{ id: 'worried', en: "I'm worried about…" }],
  }), ENV));
  assert.equal(res.status, 200);
  const j = await res.json();
  assert.equal(j.corrections.length, 3, 'максимум три правки — жорстко на сервері');
  assert.equal(j.totalFound, 6, 'решта рахується, але не показується');
  assert.deepEqual(j.usedTargets, ['worried']);
});

test('вигадана моделлю конструкція не зараховується', async () => {
  const res = await withUpstream(llmReply(JSON.stringify({
    corrections: [], improved: 'I am fine.', usedTargets: ['worried', 'такого-немає'], totalFound: 0,
  })), () => worker.fetch(post('/api/analyze', {
    transcript: 'I am fine.', targets: [{ id: 'worried', en: "I'm worried about…" }],
  }), ENV));
  assert.deepEqual((await res.json()).usedTargets, ['worried']);
});

test('проповідь у відповіді моделі блокується на виході', async () => {
  const res = await withUpstream(llmReply(JSON.stringify({
    corrections: [], improved: 'God is telling you to be brave.', usedTargets: [], totalFound: 0,
  })), () => worker.fetch(post('/api/analyze', { transcript: 'I am scared.', targets: [] }), ENV));
  assert.equal(res.status, 422);
  assert.equal((await res.json()).error, 'blocked');
});

test('сміття замість JSON — це помилка, а не тихий фолбек', async () => {
  const res = await withUpstream(llmReply('вибач, не можу'),
    () => worker.fetch(post('/api/analyze', { transcript: 'I am scared.', targets: [] }), ENV));
  assert.equal(res.status, 502);
});

test('падіння OpenAI не розкриває клієнтові подробиць', async () => {
  const res = await withUpstream(
    () => new Response('{"error":{"message":"Incorrect API key sk-abc123"}}', { status: 401 }),
    () => worker.fetch(post('/api/analyze', { transcript: 'hi', targets: [] }), ENV));
  const body = await res.text();
  assert.equal(res.status, 502);
  assert.ok(!body.includes('sk-abc'), 'ключ не має просочитися у відповідь');
  assert.ok(!body.includes('Incorrect API key'), 'подробиці постачальника назовні не йдуть');
});

test('усе, що не /api/, віддається як статичний сайт', async () => {
  const res = await worker.fetch(new Request('https://example.com/index.html'), ENV);
  assert.equal(await res.text(), 'site');
});

test('промпт забороняє духовні коментарі й вимагає рахувати сире мовлення', async () => {
  const sys = buildMessages({ transcript: 'x', targets: [] })[0].content;
  assert.match(sys, /Бога, віру, молитву/);
  assert.match(sys, /СИРОМУ тексті/);
  assert.match(sys, /Не більше трьох правок/);
});

test('parseAnalysis вимагає improved і не вигадує його', () => {
  assert.throws(() => parseAnalysis({ corrections: [], improved: '' }, { transcript: 'x' }));
});

test('невідома модель називається прямо, а не ховається за «щось пішло не так»', async () => {
  const res = await withUpstream(
    () => new Response('{"error":{"message":"The model does not exist"}}', { status: 404 }),
    () => worker.fetch(post('/api/analyze', { transcript: 'hi', targets: [] }), ENV));
  assert.equal(res.status, 502);
  assert.equal((await res.json()).error, 'bad_model');
});

test('назву моделі можна змінити змінною середовища, не чіпаючи код', async () => {
  let sent = null;
  const real = globalThis.fetch;
  globalThis.fetch = async (_url, init) => { sent = JSON.parse(init.body); return llmReply(JSON.stringify({ corrections: [], improved: 'ok.', usedTargets: [], totalFound: 0 }))(); };
  try {
    await worker.fetch(post('/api/analyze', { transcript: 'hi', targets: [] }), { ...ENV, LLM_MODEL: 'зовсім-інша-модель' });
  } finally { globalThis.fetch = real; }
  assert.equal(sent.model, 'зовсім-інша-модель');
});

test('невідома адреса розпізнавання називається прямо', async () => {
  const fd = new FormData();
  fd.append('audio', fakeWebm(), 'a.webm');
  const req = new Request('https://example.com/api/stt', { method: 'POST', body: fd, headers: { 'x-sia-pass': PASS } });
  const res = await withUpstream(() => new Response('{}', { status: 404 }), () => worker.fetch(req, ENV));
  assert.equal((await res.json()).error, 'bad_stt');
});

test('відмова в дозволі на розпізнавання не плутається зі збоєм', async () => {
  const fd = new FormData();
  fd.append('audio', fakeWebm(), 'a.webm');
  const req = new Request('https://example.com/api/stt', { method: 'POST', body: fd, headers: { 'x-sia-pass': PASS } });
  const res = await withUpstream(() => new Response('{}', { status: 403 }), () => worker.fetch(req, ENV));
  assert.equal((await res.json()).error, 'stt_forbidden');
});

/* Два інтерфейси OpenAI: старий /chat/completions і новіший /responses.
   Який із них доступний — залежить від акаунта, тож Worker має розуміти
   обидва, а не вгадувати один. */

test('відповідь у формі /responses читається', () => {
  assert.equal(extractText({ output: [{ content: [{ text: 'привіт' }] }] }), 'привіт');
  assert.equal(extractText({ output_text: 'привіт' }), 'привіт');
});

test('відповідь у старій формі /chat/completions теж читається', () => {
  assert.equal(extractText({ choices: [{ message: { content: 'привіт' } }] }), 'привіт');
});

test('незнайома форма відповіді дає порожнє, а не викидає виняток', () => {
  assert.equal(extractText({ щось: 'інше' }), '');
  assert.equal(extractText(null), '');
});

test('тіло запиту добирається за адресою', () => {
  const msgs = [{ role: 'system', content: 'СИС' }, { role: 'user', content: 'ЮЗЕР' }];
  const r = buildRequestBody({ path: '/responses', model: 'm', messages: msgs });
  assert.equal(r.instructions, 'СИС');
  assert.equal(r.input, 'ЮЗЕР');
  assert.ok(!r.messages, '/responses не приймає messages');

  const c = buildRequestBody({ path: '/chat/completions', model: 'm', messages: msgs });
  assert.equal(c.messages.length, 2);
  assert.ok(!c.instructions, '/chat/completions не приймає instructions');
});

test('порожня відповідь моделі — це помилка, а не порожній розбір', async () => {
  const res = await withUpstream(
    () => new Response(JSON.stringify({ output: [] }), { status: 200 }),
    () => worker.fetch(post('/api/analyze', { transcript: 'hi', targets: [] }), ENV));
  assert.equal(res.status, 502);
});

test('старий інтерфейс працює, якщо вказати його явно', async () => {
  const chatReply = () => new Response(JSON.stringify({
    choices: [{ message: { content: JSON.stringify({ corrections: [], improved: 'I am fine.', usedTargets: [], totalFound: 0 }) } }],
  }), { status: 200 });
  const res = await withUpstream(chatReply, () => worker.fetch(
    post('/api/analyze', { transcript: 'I am fine.', targets: [] }),
    { ...ENV, LLM_PATH: '/chat/completions' }));
  assert.equal(res.status, 200);
  assert.equal((await res.json()).improved, 'I am fine.');
});

test('промпт вимагає короткий фрагмент правки, а не ціле речення', () => {
  const sys = buildMessages({ transcript: 'x', targets: [] })[0].content;
  assert.match(sys, /НАЙКОРОТШИЙ фрагмент/);
  assert.match(sys, /Не ціле речення/);
});

/* ───────── аналітика ─────────
   Найважливіше тут не «чи записалася подія», а чи НЕ МОЖЕ в базу
   потрапити текст відповіді. Клієнт підмінити може будь-хто, тож
   перевіряється саме серверний фільтр. */

const { sanitizeEvent } = await import('../worker/index.js');

test('текст відповіді не проходить у подію навіть якщо його підсунути', () => {
  const ev = sanitizeEvent({
    name: 'lesson_completed', day: 3, at: 1,
    transcript: 'I am worried about my owner, he is in hospital',
    text: 'щось особисте', name_of_user: 'Олег', answer: 'приватне',
  });
  assert.deepEqual(Object.keys(ev.props), ['day'], 'дозволено тільки поля з білого списку');
  assert.equal(JSON.stringify(ev).includes('hospital'), false);
  assert.equal(JSON.stringify(ev).includes('Олег'), false);
});

test('довгий рядок у дозволеному полі теж відкидається', () => {
  const ev = sanitizeEvent({ name: 'lesson_started', reason: 'ц'.repeat(41), at: 1 });
  assert.equal(ev.props.reason, undefined);
  const ok = sanitizeEvent({ name: 'lesson_started', reason: 'коротко', at: 1 });
  assert.equal(ok.props.reason, 'коротко');
});

test('невідома назва події відкидається цілком', () => {
  assert.equal(sanitizeEvent({ name: 'вигадана_подія', at: 1 }), null);
  assert.equal(sanitizeEvent(null), null);
  assert.equal(sanitizeEvent('рядок'), null);
});

test('вкладений об\'єкт не просочується в props', () => {
  const ev = sanitizeEvent({ name: 'lesson_completed', day: { hidden: 'текст' }, at: 1 });
  assert.equal(typeof ev.props.day, 'undefined');
});

test('статистика закрита ключем', async () => {
  const withDb = { ...ENV, DB: {}, STATS_KEY: 'секрет' };
  const noKey = await worker.fetch(new Request('https://example.com/stats'), withDb);
  assert.equal(noKey.status, 401);
  const wrong = await worker.fetch(new Request('https://example.com/stats?key=не-той'), withDb);
  assert.equal(wrong.status, 401);
});

test('без сховища подій сервер каже про це прямо', async () => {
  const res = await worker.fetch(post('/api/events', { device: 'd1', events: [] }), { ...ENV, DB: undefined });
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error, 'no_db');
});

/** Мінімальний двійник D1: пам'ятає, чи створено таблицю, і кидає, якщо ні. */
function fakeD1() {
  let created = false;
  const rowFor = () => ({ n: 0 });
  return {
    get created() { return created; },
    async exec(sql) { if (/CREATE TABLE/i.test(sql)) created = true; },
    prepare(sql) {
      const stmt = {
        bind: () => stmt,
        async first() {
          if (!created) throw new Error('no such table: events');
          return rowFor(sql);
        },
        async all() {
          if (!created) throw new Error('no such table: events');
          return { results: [] };
        },
      };
      return stmt;
    },
  };
}

test('статистика на порожній базі показує воронку, а не помилку платформи', async () => {
  // Власник відкриває /stats ДО першого користувача. Таблиці ще немає,
  // бо її створювала лише перша подія — і сторінка падала винятком, а
  // Cloudflare показував «Error 1101». Порожня воронка — правильна
  // відповідь; сторінка помилки — ні.
  const db = fakeD1();
  const res = await worker.fetch(
    asOwner('/stats', 'секрет'),
    { ...ENV, DB: db, STATS_KEY: 'секрет' });
  assert.equal(res.status, 200, 'сторінка мусить відкритися');
  assert.equal(db.created, true, 'таблиця створюється й тут, не лише при першій події');
  const html = await res.text();
  assert.ok(/Відкрили лендинг/.test(html), 'воронка на місці');
});

test('коли статистика справді зламалася, вона каже що саме', async () => {
  // Сторінку відкривають саме тоді, коли щось не так. Платформна
  // заглушка тут марна: з неї не видно нічого.
  const broken = {
    async exec() { throw new Error('сховище недоступне'); },
    prepare() { throw new Error('сховище недоступне'); },
  };
  const res = await worker.fetch(
    asOwner('/stats', 'секрет'),
    { ...ENV, DB: broken, STATS_KEY: 'секрет' });
  assert.equal(res.status, 500);
  assert.ok((await res.text()).includes('сховище недоступне'));
});

test('вичерпаний ліміт OpenAI має власний код, а не «спробуйте ще раз»', async () => {
  // 429 на акаунті з лімітом витрат означає, що скінчилися гроші. Повтор
  // не допоможе, і казати людині «спробуйте ще раз» — обманювати її.
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('rate limited', { status: 429 });
  try {
    const fd = new FormData();
    fd.append('audio', fakeWebm(), 'a.webm');
    const res = await worker.fetch(
      new Request('https://example.com/api/stt', { method: 'POST', body: fd, headers: { 'x-sia-pass': PASS } }),
      { ...ENV, OPENAI_API_KEY: 'k' });
    assert.equal(res.status, 503);
    assert.equal((await res.json()).error, 'quota');

    const res2 = await worker.fetch(
      new Request('https://example.com/api/analyze', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-sia-pass': PASS },
        body: JSON.stringify({ transcript: 'I am worried about my future.', targets: [] }),
      }),
      { ...ENV, OPENAI_API_KEY: 'k' });
    assert.equal(res2.status, 503);
    assert.equal((await res2.json()).error, 'quota');
  } finally { globalThis.fetch = realFetch; }
});

// ── A1: хто має право витрачати гроші ───────────────────────────────
//
// Аудит 12.11.2026: ідентифікатор пристрою надсилав сам клієнт, тож нове
// значення заголовка давало нову квоту. Тепер платний запит вимагає
// підписаної перепустки, а будь-який сумнів ЗАКРИВАЄ доступ.

test('A1: без перепустки платний запит не проходить', async () => {
  const quiet = console.error; console.error = () => {};
  try {
    const req = new Request('https://example.com/api/analyze', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ transcript: 'I am scared.' }),
    });
    const res = await worker.fetch(req, ENV);
    assert.equal(res.status, 403);
    assert.equal((await res.json()).error, 'no_pass');
  } finally { console.error = quiet; }
});

test('A1: підроблена перепустка не проходить', async () => {
  const quiet = console.error; console.error = () => {};
  try {
    const res = await worker.fetch(
      post('/api/analyze', { transcript: 'I am scared.' }, { 'x-sia-pass': 'v1.eyJpZCI6ImhhY2siLCJleHAiOjk5OTk5OTk5OTk5OTl9.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' }),
      ENV);
    assert.equal(res.status, 403);
  } finally { console.error = quiet; }
});

test('A1: прострочена перепустка не проходить', async () => {
  const { verifyPass } = await import('../worker/access.js');
  const old = await mintPass(SECRET, 'tester', 1);
  const later = Date.now() + 2 * 86400_000;
  assert.equal((await verifyPass(SECRET, old, later)).reason, 'expired');
});

test('A1: перепустка, підписана чужим секретом, не проходить', async () => {
  const { verifyPass } = await import('../worker/access.js');
  const foreign = await mintPass('інший-секрет', 'tester', 30);
  assert.equal((await verifyPass(SECRET, foreign)).reason, 'bad_signature');
});

test('A1: чинна перепустка розпізнається й несе ідентифікатор', async () => {
  const { verifyPass } = await import('../worker/access.js');
  const r = await verifyPass(SECRET, PASS);
  assert.equal(r.ok, true);
  assert.equal(r.id, 'tester');
});

test('A1: доступ окремого тестувальника можна відкликати', async () => {
  const quiet = console.error; console.error = () => {};
  try {
    const env = { ...ENV, DB: fakeQuotaDb({ revoked: ['tester'] }) };
    const res = await worker.fetch(post('/api/analyze', { transcript: 'I am scared.' }), env);
    assert.equal(res.status, 403);
    assert.equal((await res.json()).error, 'no_pass');
  } finally { console.error = quiet; }
});

test('A1: без секрету для підпису платний запит блокується, а не пропускається', async () => {
  const quiet = console.error; console.error = () => {};
  try {
    const res = await worker.fetch(post('/api/analyze', { transcript: 'I am scared.' }),
      { ...ENV, INVITE_SECRET: '' });
    assert.equal(res.status, 503);
    assert.equal((await res.json()).error, 'ai_unavailable');
  } finally { console.error = quiet; }
});

test('A1: поломка сховища БЛОКУЄ платний запит', async () => {
  // Розворот попереднього рішення, погоджений із власником. Раніше збій
  // обліку пропускав запит, щоб не валити живих людей. При відкритому
  // платному ендпоінті це означало чужі гроші без стелі.
  const quiet = console.error; console.error = () => {};
  try {
    const broken = { async exec() { throw new Error('D1 down'); }, prepare() { throw new Error('D1 down'); } };
    const res = await worker.fetch(post('/api/analyze', { transcript: 'I am scared.' }),
      { ...ENV, DB: broken });
    assert.equal(res.status, 503);
    assert.equal((await res.json()).error, 'ai_unavailable');
  } finally { console.error = quiet; }
});

test('A1: аварійний вимикач спиняє платні запити', async () => {
  const res = await worker.fetch(post('/api/analyze', { transcript: 'I am scared.' }),
    { ...ENV, AI_OFF: '1' });
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error, 'ai_off');
});

test('A1: безкоштовні події не вимагають перепустки', async () => {
  const req = new Request('https://example.com/api/events', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ events: [] }),
  });
  const res = await worker.fetch(req, ENV);
  assert.notEqual(res.status, 403, 'аналітика не має впиратися в перепустку');
});

// ── A1: квоти ───────────────────────────────────────────────────────

test('A1: лічильник росте одним атомарним запитом', async () => {
  const { countAndCheck } = await import('../worker/ratelimit.js');
  const db = fakeQuotaDb();
  // Паралельні запити не мають обганяти одне одного: кожен бачить своє
  // число, і жодне не повторюється.
  const seen = await Promise.all(Array.from({ length: 10 }, () =>
    countAndCheck(db, 'p1', { limits: { perMinute: 100, perHour: 100, perDay: 100 } })));
  assert.ok(seen.every(r => r.ok));
  const dayKey = [...db.__counters.keys()].find(k => k.startsWith('p1|d:'));
  assert.equal(db.__counters.get(dayKey), 10, 'жоден запит не загубився');
});

test('A1: звичайне користування в межі вкладається', async () => {
  const { countAndCheck } = await import('../worker/ratelimit.js');
  const db = fakeQuotaDb();
  for (let i = 0; i < 10; i++) {
    const r = await countAndCheck(db, 'людина', { limits: { perMinute: 12, perHour: 60, perDay: 200 } });
    assert.equal(r.ok, true, 'справжня людина не має впертися: запит ' + (i + 1));
  }
});

test('A1: сплеск зупиняється хвилинною межею', async () => {
  const { countAndCheck } = await import('../worker/ratelimit.js');
  const db = fakeQuotaDb();
  const limits = { perMinute: 3, perHour: 60, perDay: 200 };
  for (let i = 0; i < 3; i++) assert.equal((await countAndCheck(db, 'бот', { limits })).ok, true);
  const blocked = await countAndCheck(db, 'бот', { limits });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.scope, 'minute');
});

test('A1: квоти різних перепусток не змішуються', async () => {
  const { countAndCheck } = await import('../worker/ratelimit.js');
  const db = fakeQuotaDb();
  const limits = { perMinute: 2, perHour: 60, perDay: 200 };
  await countAndCheck(db, 'один', { limits });
  await countAndCheck(db, 'один', { limits });
  assert.equal((await countAndCheck(db, 'один', { limits })).ok, false);
  assert.equal((await countAndCheck(db, 'два', { limits })).ok, true, 'сусід не винен');
});

test('A1: глобальна денна стеля спиняє всіх разом', async () => {
  const { countAndCheck } = await import('../worker/ratelimit.js');
  const db = fakeQuotaDb();
  const opts = { limits: { perMinute: 999, perHour: 999, perDay: 999 }, globalDay: 3 };
  for (let i = 0; i < 3; i++) assert.equal((await countAndCheck(db, 'хтось' + i, opts)).ok, true);
  const blocked = await countAndCheck(db, 'ще-хтось', opts);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.scope, 'global');
});

test('A1: немає сховища — немає платного запиту', async () => {
  const { countAndCheck } = await import('../worker/ratelimit.js');
  assert.equal((await countAndCheck(null, 'хтось')).ok, false);
});

test('A1: LIMITS_OFF знімає лише особисті межі, не доступ і не стелю', async () => {
  const { perUserLimitsEnabled, aiEnabled, globalDayCap } = await import('../worker/ratelimit.js');
  assert.equal(perUserLimitsEnabled({}), true);
  assert.equal(perUserLimitsEnabled({ LIMITS_OFF: '1' }), false);
  // Вимикач налагодження не сміє відчиняти платний ендпоінт назовні.
  assert.equal(aiEnabled({ LIMITS_OFF: '1' }), true);
  assert.equal(globalDayCap({ LIMITS_OFF: '1' }) > 0, true);
});

test('A1: глобальна стеля налаштовується без деплою', async () => {
  const { globalDayCap, DEFAULT_GLOBAL_DAY } = await import('../worker/ratelimit.js');
  assert.equal(globalDayCap({}), DEFAULT_GLOBAL_DAY);
  assert.equal(globalDayCap({ AI_DAILY_CAP: '42' }), 42);
  assert.equal(globalDayCap({ AI_DAILY_CAP: 'дурниця' }), DEFAULT_GLOBAL_DAY);
});

// ── A1: видача перепусток власником ─────────────────────────────────

test('A1: видати перепустку може тільки власник', async () => {
  const res = await worker.fetch(get('/invite?id=t07&key=не-той'), ENV);
  assert.equal(res.status, 401);
});

test('A1: видана перепустка одразу чинна', async () => {
  const { verifyPass } = await import('../worker/access.js');
  const res = await worker.fetch(asOwner('/invite?id=t07&days=30'), ENV);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.match(body.link, /\?pass=/);
  const pass = decodeURIComponent(body.link.split('pass=')[1]);
  assert.equal((await verifyPass(SECRET, pass)).id, 't07');
});

test('A1: сміттєвий ідентифікатор перепустки не приймається', async () => {
  const res = await worker.fetch(asOwner('/invite?id=' + encodeURIComponent('../../etc')), ENV);
  assert.equal(res.status, 400);
});


// ── A10: ключ власника не лишається в адресному рядку ───────────────
//
// Ключ у рядку адреси осідає в історії браузера, у журналах проксі й у
// будь-якому скопійованому посиланні. Прибрати його зовсім не можна —
// власник має якось увійти першого разу, — але лишатися там він не має.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const swHere = dirname(fileURLToPath(import.meta.url));
const swSrc = readFileSync(join(swHere, '..', 'sw.js'), 'utf8');

test('A10: ключ з адреси переїжджає в cookie, а адреса чиститься', async () => {
  const res = await worker.fetch(get('/stats?key=' + encodeURIComponent(ENV.STATS_KEY)),
    { ...ENV, DB: fakeQuotaDb() });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), '/stats', 'ключа в адресі більше немає');
  const cookie = res.headers.get('set-cookie') || '';
  assert.ok(cookie.includes('sia_owner=' + encodeURIComponent(ENV.STATS_KEY)),
    'ключ має переїхати в cookie — закодованим, бо заголовок не приймає кирилиці');
  assert.ok(/HttpOnly/i.test(cookie), 'скрипт на сторінці не повинен його читати');
  assert.ok(/SameSite=Strict/i.test(cookie), 'чужий сайт не має надсилати його за нас');
  assert.ok(/Secure/i.test(cookie));
});

test('A10: те саме для видачі перепусток', async () => {
  const res = await worker.fetch(get('/invite?id=t07&key=' + encodeURIComponent(ENV.STATS_KEY)), ENV);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), '/invite?id=t07');
});

test('A10: чужий ключ у cookie не відчиняє статистику', async () => {
  const res = await worker.fetch(
    new Request('https://example.com/stats', { headers: { cookie: 'sia_owner=' + encodeURIComponent('не-той') } }),
    { ...ENV, DB: fakeQuotaDb(), STATS_KEY: 'справжній' });
  assert.equal(res.status, 401);
});

// ── A10: service worker не кешує секретів і помилок ─────────────────

/**
 * Запускає sw.js по-справжньому в підставному оточенні й повертає його
 * обробник запитів.
 *
 * Перша версія цих перевірок просто шукала рядки у файлі — і коли я
 * навмисно прибрав ВИКЛИК offLimits, залишивши список на місці, тест
 * не впав. Запобіжник, який не падає від поломки, не запобіжник.
 */
function loadServiceWorker() {
  const handlers = {};
  const fakeSelf = {
    addEventListener: (type, fn) => { handlers[type] = fn; },
    skipWaiting: () => {},
    clients: { claim: () => {} },
  };
  const fakeCaches = {
    open: async () => ({ put: async () => {}, addAll: async () => {} }),
    match: async () => undefined,
    keys: async () => [],
    delete: async () => {},
  };
  const calls = { fetched: [], cached: [] };
  const fakeFetch = async (req) => {
    calls.fetched.push(String(req.url || req));
    return new Response('ok', { status: 200 });
  };
  // eslint-disable-next-line no-new-func
  new Function('self', 'location', 'caches', 'fetch', swSrc)(
    fakeSelf, { origin: 'https://example.com' }, fakeCaches, fakeFetch);
  return { onFetch: handlers.fetch, calls };
}

/** Чи взяв service worker цей запит на себе. */
function swHandles(url, init = {}) {
  const { onFetch } = loadServiceWorker();
  let taken = false;
  onFetch({
    request: new Request(url, init),
    respondWith: () => { taken = true; },
  });
  return taken;
}

test('A10: service worker не торкається секретних і динамічних адрес', () => {
  // Звичайний файл оболонки — бере на себе й кешує.
  assert.equal(swHandles('https://example.com/src/styles.css'), true,
    'статику SW має обслуговувати, інакше офлайн не працює');

  // А ці — ні. Ключ власника й перепустка не мають осідати в кеші
  // браузера, а відповіді /api/ динамічні й кешуванню не підлягають.
  assert.equal(swHandles('https://example.com/stats?key=секрет'), false);
  assert.equal(swHandles('https://example.com/invite?id=t07&key=секрет'), false);
  assert.equal(swHandles('https://example.com/revoke?id=t07'), false);
  assert.equal(swHandles('https://example.com/api/progress/get'), false);
  assert.equal(swHandles('https://example.com/?pass=v1.a.b'), false,
    'адреса з перепусткою теж не має потрапляти в кеш');
});

test('A10: чужий домен і не-GET проходять повз service worker', () => {
  assert.equal(swHandles('https://openai.com/v1/responses'), false);
  assert.equal(swHandles('https://example.com/index.html', { method: 'POST' }), false);
});

test('A10: кешується лише вдала відповідь', () => {
  assert.ok(/res\.ok/.test(swSrc),
    'інакше одна помилка 500 застрягає в кеші й переживає полагоджений сервер');
});

test('A10: оболонка віддається лише там, де чекають на сторінку', () => {
  assert.ok(/req\.mode === 'navigate'/.test(swSrc),
    'HTML замість JS-модуля ламається так, що причину не впізнати');
});
