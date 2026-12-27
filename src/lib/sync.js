// Синхронізація прогресу з сервером.
//
// ПРАВИЛО ЦЬОГО ФАЙЛУ: синхронізація ніколи не заважає уроку. Немає
// мережі, немає перепустки, сервер мовчить, сховище впало — застосунок
// працює далі з того, що лежить у браузері. Жодна помилка звідси не
// доходить до людини й не спиняє її день.
//
// Що саме їде на сервер — вирішує sync-shape.js, і там же пояснено, чому
// власні речення людини туди не потрапляють без окремої згоди.

import { getPass, hasPass } from './pass.js';
import { toServer, mergeFromServer } from './sync-shape.js';

const TIMEOUT_MS = 8000;

// apiBaseUrl уже містить «/api» (див. config.js). Шляхи нижче
// дописуються до нього, тому вони БЕЗ «/api» на початку — інакше
// виходило «/api/api/progress/get», чого сервер не знає, і кожен запит
// прогресу мовчки повертав 404.
function baseUrl() {
  const c = (typeof window !== 'undefined' && window.__SIA_CONFIG__) || {};
  return c.apiBaseUrl || '';
}

/** Шляхи рівно ті, що обслуговує воркер. Тест звіряє їх із worker/index.js. */
export const PATHS = {
  get: '/progress/get',
  put: '/progress/put',
  del: '/progress/delete',
};

/** Чи взагалі є сенс пробувати. */
export function syncAvailable() {
  try { return !!baseUrl() && hasPass(); } catch { return false; }
}

async function call(path, body) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(baseUrl() + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-sia-pass': getPass() },
      body: JSON.stringify(body || {}),
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/**
 * Забирає прогрес із сервера й зливає з місцевим.
 * Повертає новий стан або null, якщо нічого не змінилося.
 */
export async function pullInto(state) {
  if (!syncAvailable()) return null;
  const res = await call(PATHS.get, {});
  if (!res || !res.data) return null;
  // «Свіжіше» визначається не годинником телефона, а тим, що сервер
  // бачив останнім: годинник на пристрої може бути зсунутий на місяці.
  const merged = mergeFromServer(state, res.data, { remoteNewer: true });
  return merged;
}

/** Відправляє знімок. Нічого не повертає — і нічого не ламає. */
export async function push(state, withPhrases = false) {
  if (!syncAvailable()) return false;
  const res = await call(PATHS.put, { data: toServer(state, withPhrases) });
  return !!(res && res.ok);
}

/** Стирає прогрес на сервері. Частина «видалити всі дані». */
export async function wipeRemote() {
  if (!syncAvailable()) return false;
  const res = await call(PATHS.del, {});
  return !!(res && res.ok);
}

/**
 * Відкладена відправка. persist() у застосунку викликається часто —
 * після кожного кроку уроку. Слати знімок щоразу означало б десятки
 * зайвих запитів на урок.
 */
export function debouncedPush(getState, { delay = 2500, withPhrases = () => false } = {}) {
  let timer = 0;
  return function schedule() {
    try { clearTimeout(timer); } catch {}
    timer = setTimeout(() => {
      try { push(getState(), withPhrases()); } catch { /* тиша навмисна */ }
    }, delay);
  };
}
