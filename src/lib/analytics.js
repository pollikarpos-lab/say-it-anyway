// Аналітика БЕЗ вмісту особистої відповіді.
//
// Що надсилається: назва події з білого списку EVENTS, кілька числових
// полів з білого списку ALLOWED_PROPS, час і анонімний ідентифікатор
// пристрою. Більше нічого.
//
// Що НЕ надсилається ніколи: текст відповіді, транскрипція, ім'я, аудіо.
// Технічно це неможливо: поля поза ALLOWED_PROPS відкидаються, а рядки
// довші за 40 символів — теж. Той самий фільтр повторений на сервері,
// бо клієнт можна підмінити.
//
// Надсилання працює ТІЛЬКИ на справжньому домені. На localhost події
// лишаються локальними — щоб розробка й тести не засмічували статистику.

import { liveMode } from './live-mode.js';

export const EVENTS = [
  'landing_viewed','onboarding_started','onboarding_completed','lesson_started',
  'consent_accepted','microphone_permission_granted','microphone_permission_denied',
  'voice_recording_started','voice_submitted','transcription_succeeded','transcription_failed',
  'feedback_shown','improved_audio_played','retry_started','phrase_saved','lesson_completed',
  'app_install_prompt_shown','app_installed','recording_deleted','user_data_deleted',
  'crisis_screen_shown','text_fallback_used','analysis_failed','route_chosen','route_peeked',
  'recording_too_quiet','speech_rate_changed','lesson_resumed',
  'words_opened','words_review_started',
  // День 6: чи сказала людина це живій людині. Відповідь закодована в
  // НАЗВІ події, а не в полі. Рядкове поле було б дверима для вільного
  // тексту, а назви подій — закритий список, у який нічого не підсунеш.
  'real_talk_asked','real_talk_said','real_talk_partly','real_talk_not_yet',
  'build_started','build_finished',
  // Пригадування: чи згадала людина фразу сама, до того як побачила
  // відповідь. Це єдине число, яке каже, чи повторення працює.
  'recall_shown','recall_hit','recall_miss',
  // Друга спроба сказати свою думку вголос після розбору.
  'said_again',
];

const KEY = 'sia.events';
const MAX = 300;

// Поля, які дозволено класти в props. Усе інше відкидається — це технічний
// запобіжник проти випадкового витоку тексту відповіді в аналітику.
export const ALLOWED_PROPS = new Set([
  // «mode» тут НЕМАЄ навмисно: його значення — christian або open,
  // тобто позначка віри. Випадковий номер пристрою не робить такі дані
  // анонімними, а користі з них для воронки нуль.
  'day','ms','durationMs','count','reason','provider','source','ok','step','kind','rate',
  // Id маршруту — короткий фіксований рядок («fear-7»), не вільний текст.
  // Потрібен, щоб бачити, з якої теми люди починають: саме заради цього
  // з'явився вибір теми на старті.
  'route',
]);

export function track(name, props = {}) {
  // Подія, якої немає в EVENTS, зникає мовчки. Саме так зник
  // `analysis_failed`: його додали в код, забули додати сюди — і перший
  // же живий провал розбору не лишив жодного сліду. Тепер за цим стежить
  // тест, який звіряє всі виклики track() у src/ з цим списком.
  if (!EVENTS.includes(name)) { console.warn('[analytics] невідома подія:', name); return; }
  const safe = {};
  for (const [k, v] of Object.entries(props)) {
    if (!ALLOWED_PROPS.has(k)) continue;
    if (typeof v === 'string' && v.length > 40) continue; // ніякого вільного тексту
    safe[k] = v;
  }
  const ev = { name, at: Date.now(), ...safe };
  try {
    const log = JSON.parse(localStorage.getItem(KEY) || '[]');
    log.push(ev);
    localStorage.setItem(KEY, JSON.stringify(log.slice(-MAX)));
  } catch {}
  if (globalThis.__SIA_DEBUG__) console.log('[event]', ev);

  if (sendingEnabled()) {
    queue(ev);
    // Пачками, а не по одній події: менше запитів і менше батареї.
    clearTimeout(flushTimer);
    flushTimer = setTimeout(flush, 3000);
  }
  return ev;
}

/* ───────── надсилання ───────── */

const QUEUE_KEY = 'sia.events.queue';
const DEVICE_KEY = 'sia.device';
let flushTimer = 0;

/** Анонімний ідентифікатор пристрою. Випадковий, не пов'язаний з людиною. */
export function deviceId() {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = 'd' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch { return 'd-unknown'; }
}

// Та сама умова, що й у провайдерів: без перепустки застосунок для
// людини в демо-режимі, і події лишаються в браузері — рівно так, як
// обіцяно на екрані приватності.
function sendingEnabled() {
  return liveMode();
}

function queue(ev) {
  try {
    const q = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    q.push(ev);
    localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(-100)));
  } catch {}
}

/** Надсилає накопичене. Помилка мережі не втрачає події — вони чекають. */
export async function flush() {
  if (!sendingEnabled()) return;
  let q = [];
  try { q = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]'); } catch {}
  if (!q.length) return;
  const cfg = window.__SIA_CONFIG__ || {};
  try {
    const res = await fetch(`${cfg.apiBaseUrl}/events`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ device: deviceId(), events: q }),
      keepalive: true,
    });
    if (res.ok) localStorage.setItem(QUEUE_KEY, '[]');
  } catch { /* лишається в черзі до наступного разу */ }
}

export function readLog() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}
export function clearLog() {
  try { localStorage.removeItem(KEY); localStorage.removeItem(QUEUE_KEY); } catch {}
}

/** Видалення всіх даних стирає і анонімний ідентифікатор. */
export function clearDevice() { try { localStorage.removeItem(DEVICE_KEY); } catch {} }
