// Зірки острова — за сміливість, а не за правильність.
//
// ЧОМУ ЦЕ НЕ БАЛИ. Бали, рівні й відсотки прибрані з продукту свідомо:
// людина, яка соромиться говорити, мовчить саме тому, що боїться
// оцінки. Зірки тут нічого не оцінюють — вони називають те, що
// СТАЛОСЯ, трьома фактами:
//
//   ★    тема пройдена
//   ★★   і людина справді говорила вголос, а не відповідала текстом
//   ★★★  і сказала це живій людині
//
// Жодна з них не про якість англійської. Третя — найважча й
// найцінніша, бо це єдиний крок, який виходить за межі застосунку.
//
// Чого тут навмисно немає: втрати зірок, згорання, порівняння з
// іншими людьми й будь-якого «ти міг би краще».
//
// Модуль чистий: ні DOM, ні сховища.

import { ROUTES } from '../content/routes.js';
import { builtDays } from '../content/lessons.js';

/** Скільки днів з голосом достатньо для другої зірки. */
export const SPOKEN_FOR_STAR = 5;

function bucketOf(state, routeId) {
  const s = state || {};
  if ((s.activeRoute || 'fear-7') === routeId) return s;
  return (s.byRoute || {})[routeId] || {};
}

/**
 * Три факти про тему й кількість зірок.
 * @returns {{stars:number, done:boolean, spoken:number, told:boolean, days:number}}
 */
export function starsFor(state, routeId) {
  const b = bucketOf(state, routeId);
  const all = builtDays(routeId);
  const done = all.length > 0 && all.every(d => (b.completedDays || []).includes(d));

  let spoken = 0;
  for (const [, l] of Object.entries(b.lessons || {})) {
    if (l && (l.speechMs || 0) > 0) spoken++;
  }

  const rt = ((state || {}).realTalk || {})[routeId];
  const told = !!(rt && rt.answer === 'yes');

  let stars = 0;
  if (done) stars = 1;
  if (done && spoken >= SPOKEN_FOR_STAR) stars = 2;
  if (done && spoken >= SPOKEN_FOR_STAR && told) stars = 3;

  return { stars, done, spoken, told, days: all.length };
}

/** Що саме означає кожна зірка — тими словами, які побачить людина. */
export function starFacts(state, routeId) {
  const s = starsFor(state, routeId);
  return [
    { got: s.done, text: `Пройдено всі ${s.days} днів` },
    { got: s.done && s.spoken >= SPOKEN_FOR_STAR,
      text: `Говорив уголос щонайменше ${SPOKEN_FOR_STAR} днів` },
    { got: s.told, text: 'Сказав це живій людині' },
  ];
}

/** Зірки по всіх темах разом — для підпису на мапі. */
export function totalStars(state) {
  let got = 0;
  for (const r of ROUTES) got += starsFor(state, r.id).stars;
  return { got, max: ROUTES.length * 3 };
}
