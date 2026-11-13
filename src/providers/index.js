import { createMockStt, createMockLlm, createBrowserTts } from './mock.js';
import { createHttpStt, createHttpLlm, createHttpTts } from './http.js';
import { getLesson } from '../content/lessons.js';
import { hasPass } from '../lib/pass.js';

/**
 * Конфіг читається з window.__SIA_CONFIG__ (файл config.js, який кладе
 * ваш деплой). Ключів у ньому НЕМАЄ — лише режим і базовий URL проксі.
 */
function cfg() {
  const c = (typeof window !== 'undefined' && window.__SIA_CONFIG__) || {};
  return { mode: c.providerMode || 'mock', apiBaseUrl: c.apiBaseUrl || '', serverTts: !!c.serverTts };
}

export function getProviders() {
  const { mode, apiBaseUrl } = cfg();
  // ПЛАТНИЙ ШЛЯХ ВІДЧИНЯЄ ПЕРЕПУСТКА, і тільки вона. Без неї застосунок
  // не стукає на сервер узагалі: уроки, тексти, диктор і розбір за
  // правилами працюють, а платні запити просто не відбуваються. Так
  // публічний демонстраційний режим лишається безпечним — не тому, що
  // сервер відмовить, а тому, що звернення немає.
  const useHttp = mode === 'http' && !!apiBaseUrl && hasPass();
  return {
    mode: useHttp ? 'http' : 'mock',
    // Демо-текст береться за днем І за маршрутом. Тільки за днем — означало
    // б, що в другому маршруті показується чужа відповідь із першого.
    stt: useHttp ? createHttpStt(apiBaseUrl)
      : createMockStt((day, routeId) => { const l = getLesson(day, routeId); return (l && l.demoTranscript) || ''; }),
    llm: useHttp ? createHttpLlm(apiBaseUrl) : createMockLlm(),
    // TTS свідомо лишається браузерним навіть у http-режимі: голос уже
    // працює, коштує нуль і не залежить від мережі. Серверне озвучення
    // вмикається тільки явним прапорцем, коли буде за що його вмикати.
    tts: (useHttp && cfg().serverTts) ? createHttpTts(apiBaseUrl) : createBrowserTts(),
  };
}

/** Текстовий шлях (без мікрофона) — це НЕ STT. Позначаємо окремо. */
export function textAsTranscript(text) {
  return { text: String(text || '').trim(), isDemo: false, confidence: 'text', provider: 'text-input', durationMs: 0 };
}
