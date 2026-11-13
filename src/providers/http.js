// HTTP-провайдери. Клієнт НІКОЛИ не тримає ключів: він звертається лише
// до вашого власного бекенд-проксі, а проксі вже ходить у STT/LLM/TTS.
// Контракт проксі описано в docs/PROVIDERS.md. У цій версії ці провайдери
// НЕ ПЕРЕВІРЕНІ на реальному сервері — вони є як точка розширення.

import { dropEmptyCorrections, revertSwap } from '../lib/equivalents.js';
import { guardAnalysis } from '../lib/meaning.js';
import { deviceId } from '../lib/analytics.js';
import { getPass } from '../lib/pass.js';

// Розпізнавання довше за розбір: спершу вивантажується аудіо, і на
// мобільному інтернеті саме вивантаження може з'їсти більшу частину часу.

// Ідентифікатор пристрою додається до КОЖНОГО запиту — за ним сервер
// рахує межу на кількість звернень. Це той самий випадковий рядок, що
// й в аналітиці: ні з чим не пов'язаний і стирається разом з усіма
// даними. Якщо його чомусь немає, сервер порахує межу за IP — гірше,
// але не поламано.
function deviceHeaders(isForm) {
  const h = isForm ? {} : { 'content-type': 'application/json' };
  try {
    const id = deviceId();
    if (id) h['x-sia-device'] = id;
  } catch { /* приватний режим без сховища — підемо без заголовка */ }
  // Перепустка закритого тесту. Саме за нею сервер вирішує, чи цей запит
  // оплачений; ідентифікатор пристрою лишається тільки для статистики і
  // більше нічого не відчиняє.
  try {
    const pass = getPass();
    if (pass) h['x-sia-pass'] = pass;
  } catch { /* без сховища перепустки немає — сервер відмовить, і це правильно */ }
  return h;
}

const TIMEOUT_MS = 30_000;
const UPLOAD_TIMEOUT_MS = 60_000;

/**
 * Помилка, яка ПАМ'ЯТАЄ причину.
 *
 * Раніше тут було `throw new Error('HTTP ' + status)`, і тіло відповіді з
 * точним кодом («no_key», «stt_forbidden», «too_long») просто зникало.
 * Далі в аналітику писалося `reason: 'Error'` — тобто на питання «чому в
 * людини не спрацювало» відповіді не було ні в неї на екрані, ні в нас у
 * статистиці. Провал, причину якого неможливо дізнатися, коштує дорожче
 * за сам провал.
 */
function requestError(code, status, message) {
  const err = new Error(message || code);
  err.code = String(code).slice(0, 40);
  if (status) err.status = status;
  return err;
}

/** Коротка причина для аналітики. Ніколи не містить тексту відповіді. */
export function reasonOf(err) {
  // Обрізання саме тут, а не лише в requestError: причина, довша за 40
  // символів, мовчки відкидається фільтром props — і ми знову лишаємося
  // без відповіді на питання «чому». Обрізати краще, ніж втратити.
  const short = (v) => String(v).slice(0, 40);
  if (!err) return 'unknown';
  if (err.code) return short(err.code);
  if (err.name === 'AbortError') return 'timeout';
  if (err.name === 'TypeError') return 'network';
  return short(err.name || 'error');
}

async function post(url, body, opts = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), opts.timeout || TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: 'POST',
      signal: ctrl.signal,
      body: body instanceof FormData ? body : JSON.stringify(body),
      headers: deviceHeaders(body instanceof FormData),
    });
    if (!res.ok) {
      // Сервер відповідає {error, message}. Читаємо саме код, а не статус:
      // 503 буває і через відсутній ключ, і через недоступне сховище.
      let code = 'http_' + res.status;
      let message = '';
      try {
        const j = await res.json();
        if (j && j.error) code = j.error;
        if (j && j.message) message = j.message;
      } catch { /* не JSON — лишається код за статусом */ }
      throw requestError(code, res.status, message);
    }
    return await res.json();
  } finally { clearTimeout(t); }
}

export function createHttpStt(baseUrl) {
  return {
    id: 'http-stt',
    label: 'Розпізнавання на сервері',
    async transcribe(blob, opts = {}) {
      const fd = new FormData();
      fd.append('audio', blob, 'answer.webm');
      fd.append('lang', opts.lang || 'en');
      const json = await post(`${baseUrl}/stt`, fd, { timeout: UPLOAD_TIMEOUT_MS });
      return {
        text: String(json.text || ''),
        isDemo: false,
        confidence: json.confidence || 'unknown',
        provider: 'http-stt',
        durationMs: opts.durationMs || 0,
      };
    },
  };
}

export function createHttpLlm(baseUrl) {
  return {
    id: 'http-llm',
    label: 'Мовний розбір на сервері',
    async analyze({ transcript, targets = [], level = 'A2-B1' }) {
      const json = await post(`${baseUrl}/analyze`, {
        transcript, level,
        targets: targets.map(t => ({ id: t.id, en: t.en })),
      });
      // Друга перевірка порожніх і рівноцінних правок. Перша стоїть у
      // Worker; ця потрібна, бо версії клієнта й сервера розходяться в
      // часі — старий Worker міг відповісти без фільтра.
      const empty = dropEmptyCorrections(
        (json.corrections || []).slice(0, 3),
        String(json.improved || ''),
      );
      // Захист сенсу теж застосовується двічі, і з тієї самої причини:
      // старий Worker міг відповісти без нього. Правка, що міняє зміст,
      // не має пройти навіть тоді.
      const guarded = guardAnalysis({
        transcript,
        improved: empty.improved,
        corrections: empty.corrections,
        revert: revertSwap,
      });
      const dropped = empty.dropped + guarded.dropped;
      const claimedTotal = json.totalFound ?? (json.corrections || []).length;
      return {
        corrections: guarded.corrections,
        improved: guarded.improved,
        usedTargets: json.usedTargets || [],
        totalFound: Math.max(claimedTotal - dropped, guarded.corrections.length),
        isDemo: false,
        provider: 'http-llm',
        meaningFallback: guarded.fellBack || !!json.meaningFallback,
      };
    },
  };
}

export function createHttpTts(baseUrl) {
  let audio = null;
  return {
    id: 'http-tts',
    label: 'Озвучення на сервері',
    available: () => true,
    stop() { if (audio) { try { audio.pause(); } catch {} audio = null; } },
    speak(text, { onend } = {}) {
      post(`${baseUrl}/tts`, { text, voice: 'en-US' })
        .then(j => {
          audio = new Audio(j.url);
          audio.onended = () => onend && onend();
          audio.onerror = () => onend && onend();
          return audio.play();
        })
        .catch(() => onend && onend());
      return true;
    },
  };
}
