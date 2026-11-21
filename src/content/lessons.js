import { LESSON_DAY1 } from './lesson-day1.js';
import { LESSON_DAY2 } from './lesson-day2.js';
import { LESSON_DAY3 } from './lesson-day3.js';
import { LESSON_DAY4 } from './lesson-day4.js';
import { LESSON_DAY5 } from './lesson-day5.js';
import { LESSON_DAY6 } from './lesson-day6.js';
import { LESSON_DAY7 } from './lesson-day7.js';
import { LESSON_ALONE1 } from './lesson-alone1.js';
import { LESSON_ALONE2 } from './lesson-alone2.js';
import { LESSON_ALONE3 } from './lesson-alone3.js';
import { LESSON_ALONE4 } from './lesson-alone4.js';
import { LESSON_ALONE5 } from './lesson-alone5.js';
import { LESSON_ALONE6 } from './lesson-alone6.js';
import { LESSON_ALONE7 } from './lesson-alone7.js';
import { LESSON_CMP1 } from './lesson-cmp1.js';
import { LESSON_CMP2 } from './lesson-cmp2.js';
import { LESSON_CMP3 } from './lesson-cmp3.js';
import { LESSON_CMP4 } from './lesson-cmp4.js';
import { LESSON_CMP5 } from './lesson-cmp5.js';
import { LESSON_CMP6 } from './lesson-cmp6.js';
import { LESSON_CMP7 } from './lesson-cmp7.js';
import { LESSON_JOY1 } from './lesson-joy1.js';
import { LESSON_JOY2 } from './lesson-joy2.js';
import { LESSON_JOY3 } from './lesson-joy3.js';
import { LESSON_JOY4 } from './lesson-joy4.js';
import { LESSON_JOY5 } from './lesson-joy5.js';
import { LESSON_JOY6 } from './lesson-joy6.js';
import { LESSON_JOY7 } from './lesson-joy7.js';
import { LESSON_WORK1 } from './lesson-work1.js';
import { LESSON_WORK2 } from './lesson-work2.js';
import { LESSON_WORK3 } from './lesson-work3.js';
import { LESSON_WORK4 } from './lesson-work4.js';
import { LESSON_WORK5 } from './lesson-work5.js';
import { LESSON_WORK6 } from './lesson-work6.js';
import { LESSON_WORK7 } from './lesson-work7.js';
import { LESSON_FORG1 } from './lesson-forg1.js';
import { LESSON_FORG2 } from './lesson-forg2.js';
import { LESSON_FORG3 } from './lesson-forg3.js';
import { LESSON_FORG4 } from './lesson-forg4.js';
import { LESSON_FORG5 } from './lesson-forg5.js';
import { LESSON_FORG6 } from './lesson-forg6.js';
import { LESSON_FORG7 } from './lesson-forg7.js';
import { LESSON_TIRED1 } from './lesson-tired1.js';
import { LESSON_TIRED2 } from './lesson-tired2.js';
import { LESSON_TIRED3 } from './lesson-tired3.js';
import { LESSON_TIRED4 } from './lesson-tired4.js';
import { LESSON_TIRED5 } from './lesson-tired5.js';
import { LESSON_TIRED6 } from './lesson-tired6.js';
import { LESSON_TIRED7 } from './lesson-tired7.js';
import { LESSON_WAIT1 } from './lesson-wait1.js';
import { LESSON_WAIT2 } from './lesson-wait2.js';
import { LESSON_WAIT3 } from './lesson-wait3.js';
import { LESSON_WAIT4 } from './lesson-wait4.js';
import { LESSON_WAIT5 } from './lesson-wait5.js';
import { LESSON_WAIT6 } from './lesson-wait6.js';
import { LESSON_WAIT7 } from './lesson-wait7.js';
import { DEFAULT_ROUTE_ID } from './routes.js';

// Уроки за маршрутами. Ключ верхнього рівня — id маршруту, далі номер дня.
export const BY_ROUTE = {
  'fear-7': {
    1: LESSON_DAY1, 2: LESSON_DAY2, 3: LESSON_DAY3, 4: LESSON_DAY4,
    5: LESSON_DAY5, 6: LESSON_DAY6, 7: LESSON_DAY7,
  },
  'alone-7': {
    1: LESSON_ALONE1, 2: LESSON_ALONE2, 3: LESSON_ALONE3, 4: LESSON_ALONE4,
    5: LESSON_ALONE5, 6: LESSON_ALONE6, 7: LESSON_ALONE7,
  },
  'compare-7': {
    1: LESSON_CMP1, 2: LESSON_CMP2, 3: LESSON_CMP3, 4: LESSON_CMP4,
    5: LESSON_CMP5, 6: LESSON_CMP6, 7: LESSON_CMP7,
  },
  'joy-7': {
    1: LESSON_JOY1, 2: LESSON_JOY2, 3: LESSON_JOY3, 4: LESSON_JOY4,
    5: LESSON_JOY5, 6: LESSON_JOY6, 7: LESSON_JOY7,
  },
  'work-7': {
    1: LESSON_WORK1, 2: LESSON_WORK2, 3: LESSON_WORK3, 4: LESSON_WORK4,
    5: LESSON_WORK5, 6: LESSON_WORK6, 7: LESSON_WORK7,
  },
  'forgive-7': {
    1: LESSON_FORG1, 2: LESSON_FORG2, 3: LESSON_FORG3, 4: LESSON_FORG4,
    5: LESSON_FORG5, 6: LESSON_FORG6, 7: LESSON_FORG7,
  },

  'tired-7': {
    1: LESSON_TIRED1, 2: LESSON_TIRED2, 3: LESSON_TIRED3, 4: LESSON_TIRED4,
    5: LESSON_TIRED5, 6: LESSON_TIRED6, 7: LESSON_TIRED7,
  },

  'wait-7': {
    1: LESSON_WAIT1, 2: LESSON_WAIT2, 3: LESSON_WAIT3, 4: LESSON_WAIT4,
    5: LESSON_WAIT5, 6: LESSON_WAIT6, 7: LESSON_WAIT7,
  },
};

/** Дні, які реально написані. Решта чесно позначені як «готується». */
export function builtDays(routeId = DEFAULT_ROUTE_ID) {
  return Object.keys(BY_ROUTE[routeId] || {}).map(Number).sort((a, b) => a - b);
}

/** Сумісність зі старим кодом і тестами: дні першого маршруту. */
export const LESSONS = BY_ROUTE[DEFAULT_ROUTE_ID];
export const BUILT_DAYS = builtDays(DEFAULT_ROUTE_ID);

/** Увесь маршрут пройдено. */
export function routeComplete(completedDays = [], routeId = DEFAULT_ROUTE_ID) {
  const days = builtDays(routeId);
  return days.length > 0 && days.every(d => completedDays.includes(d));
}

export function getLesson(day, routeId = DEFAULT_ROUTE_ID) {
  const r = BY_ROUTE[routeId] || {};
  return r[Number(day)] || null;
}

/** День відкритий, якщо він перший, або попередній уже пройдено. */
export function isDayUnlocked(day, completedDays = [], unlockAll = false, routeId = DEFAULT_ROUTE_ID) {
  const days = builtDays(routeId);
  const n = Number(day);
  if (!days.includes(n)) return false;
  if (unlockAll || n === days[0]) return true;
  return completedDays.includes(n - 1);
}

/** Наступний день, який людині варто відкрити. */
export function nextDay(completedDays = [], routeId = DEFAULT_ROUTE_ID) {
  const days = builtDays(routeId);
  return days.find(d => !completedDays.includes(d)) || days[days.length - 1];
}
