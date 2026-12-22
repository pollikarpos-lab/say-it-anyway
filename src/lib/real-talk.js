// День 6: чи сказала людина це живій людині.
//
// НАВІЩО ЦЕ ІСНУЄ. День 6 — єдиний крок маршруту, який виходить за межі
// застосунку. Досі він закінчувався порадою «скажи це комусь» і більше
// ніколи не згадувався. Ніхто — ні людина, ні ми — не знав, чи це
// сталося.
//
// Тепер застосунок питає один раз, наступного разу, коли людина
// відкриє тему. Три відповіді, і жодна з них не програш: «не наважився»
// теж відповідь, і за неї не сварять. Якщо людина не відповіла, ми
// питаємо ще раз пізніше — але не нагадуємо й не дорікаємо.
//
// Для нас це єдине число, яке каже, чи продукт працює поза екраном.

export const ANSWERS = ['yes', 'partly', 'no'];

/** Теплий відгук на кожну відповідь. Жодна не є помилкою. */
export const REPLY = {
  yes: 'Це найважче, що є в цьому тижні. І ти це зробив.',
  partly: 'Частково — це вже не нуль. Другий раз завжди легший за перший.',
  no: 'Нічого страшного. Фраза нікуди не дінеться — скажеш, коли будеш готовий.',
};

/** Назва події для кожної відповіді. Саме назва, а не поле: див. analytics.js. */
export const EVENT = {
  yes: 'real_talk_said',
  partly: 'real_talk_partly',
  no: 'real_talk_not_yet',
};

/** Підпис на кнопці. */
export const LABEL = {
  yes: 'Так, сказав',
  partly: 'Частково',
  no: 'Не наважився',
};

const bucket = (state) => (state && state.realTalk) || {};

/** Відповідь, яку людина вже дала в цьому маршруті, або null. */
export function answerFor(state, routeId) {
  const r = bucket(state)[routeId];
  return r && ANSWERS.includes(r.answer) ? r.answer : null;
}

/**
 * Чи питати зараз.
 *
 * Питаємо лише тоді, коли всі три умови разом: день 6 пройдено, у цього
 * дня є план розмови (у темі про прощення його свідомо немає — там
 * сказано нічого не надсилати сьогодні), і людина ще не відповідала.
 *
 * @param {object} state
 * @param {object|null} lesson6 — урок шостого дня активного маршруту
 */
export function shouldAsk(state, lesson6) {
  if (!state || !lesson6 || !lesson6.realTalk) return false;
  const routeId = state.activeRoute || 'fear-7';
  if (!(state.completedDays || []).includes(6)) return false;
  return answerFor(state, routeId) === null;
}

/** Записує відповідь. Повертає НОВИЙ стан, старий не чіпає. */
export function recordAnswer(state, answer, now = Date.now()) {
  if (!ANSWERS.includes(answer)) return state;
  const routeId = (state && state.activeRoute) || 'fear-7';
  return {
    ...state,
    realTalk: { ...bucket(state), [routeId]: { answer, at: now } },
  };
}

/** Скільки маршрутів із якою відповіддю — для екрана прогресу. */
export function summary(state) {
  const out = { yes: 0, partly: 0, no: 0, total: 0 };
  for (const r of Object.values(bucket(state))) {
    if (!ANSWERS.includes(r && r.answer)) continue;
    out[r.answer]++; out.total++;
  }
  return out;
}
