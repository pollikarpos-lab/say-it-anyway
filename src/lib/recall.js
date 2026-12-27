// «Згадай фразу» — відкладене пригадування.
//
// ЧОМУ САМЕ ЦЕ. З усіх досліджень, які ми зібрали, найсильнішу
// доказову базу мають рівно дві речі: розподілене повторення в часі й
// активне пригадування. Метааналіз 48 експериментів у вивченні другої
// мови дав середній або великий ефект рознесення, причому довші
// інтервали краще працюють на відстрочених тестах. Метааналіз 122
// експериментів дав d = 0,40 для пригадування.
//
// Для порівняння: гейміфікація дає малий ефект, а абстрактні ігри на
// пам'ять не переносяться нікуди. Тому ядро продукту — тут, а не в
// нових іграх.
//
// ЯК ЦЕ ПРАЦЮЄ. Людина бачить УКРАЇНСЬКЕ значення конструкції й
// намагається пригадати англійську сама. Тільки після спроби
// відкривається відповідь. Пригадала — наступного разу через довший
// проміжок; ні — повертається завтра.
//
// ЩО МИ ВВАЖАЄМО ЗАСВОЄНИМ. Не «побачив» і не «відкрив відповідь», а
// «пригадав ІНШОГО дня без опори». Тому крок зростає лише тоді, коли
// відповідь дана в інший календарний день, ніж попередня.
//
// Чого тут немає: оцінок, відсотків, серій і «ти забув». Забув —
// нормальна відповідь, яка просто повертає картку ближче.
//
// Модуль чистий: ні DOM, ні сховища, ні годинника всередині логіки —
// час завжди передається аргументом.

// Проміжки після першого, другого й третього успіху. Четвертий успіх
// означає, що людина пригадала фразу ще й після тижневої перерви —
// тоді картка вважається засвоєною і більше не питається.
export const STEPS = [1, 3, 7];
const DAY = 86400000;

/** Календарний день за місцевим часом — щоб «інший день» означав саме день. */
export function dayKey(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

const rec = (schedule, key) => (schedule && schedule[key]) || null;

/**
 * Картки, які час показати.
 *
 * Нова конструкція (якої ще немає в розкладі) вважається доступною
 * одразу: вперше її показують наступного дня після уроку, бо в
 * колекції лежать тільки конструкції ПРОЙДЕНИХ днів.
 */
export function dueCards(words, schedule, now = Date.now(), limit = 3) {
  const list = Array.isArray(words) ? words : [];
  const out = [];
  for (const w of list) {
    if (!w || !w.en || !w.uk) continue;
    const r = rec(schedule, w.key);
    if (r && r.done) continue;
    if (r && Number(r.due) > now) continue;
    out.push({ ...w, step: r ? Number(r.step) || 0 : 0, isNew: !r });
  }
  // Спершу ті, що чекають найдовше: прострочене важливіше за свіже.
  // Нова картка рахується як «доступна щойно», інакше вона лізла б
  // поперед конструкцій, які людина вже раз не згадала.
  out.sort((a, b) => {
    const da = rec(schedule, a.key), db = rec(schedule, b.key);
    return (da ? Number(da.due) : now) - (db ? Number(db.due) : now);
  });
  return out.slice(0, Math.max(0, limit));
}

/**
 * Нотує відповідь і повертає НОВИЙ розклад.
 *
 * @param {boolean} recalled — чи пригадала людина сама, до відповіді
 */
export function afterAnswer(schedule, key, recalled, now = Date.now()) {
  const prev = rec(schedule, key) || { step: 0, lastDay: null, seen: 0 };
  const today = dayKey(now);
  const sameDay = prev.lastDay === today;

  let step = Number(prev.step) || 0;
  if (recalled && !sameDay) step += 1;      // зарахований успіх — лише іншого дня
  if (!recalled) step = 0;                   // не згадала — повертаємо до початку

  // Проміжок — той, який «заробив» цей крок: після 1-го успіху день,
  // після 2-го три, після 3-го тиждень. Четвертий успіх закриває картку.
  const done = step > STEPS.length;
  const gap = STEPS[Math.min(Math.max(step, 1), STEPS.length) - 1] * DAY;

  return {
    ...(schedule || {}),
    [key]: {
      step,
      done,
      due: now + gap,
      lastDay: today,
      seen: (Number(prev.seen) || 0) + 1,
      lastOk: !!recalled,
    },
  };
}

/** Три стани, які ми розрізняємо. Для чесного підрахунку на пілоті. */
export function stateOf(schedule, key) {
  const r = rec(schedule, key);
  if (!r) return 'new';
  if (r.done) return 'learned';     // пригадано без опори в різні дні
  if (r.step > 0) return 'recalled';
  return 'seen';                    // бачив, але ще не пригадував сам
}

/** Скільки конструкцій у кожному стані — для екрана прогресу. */
export function counts(words, schedule) {
  const out = { new: 0, seen: 0, recalled: 0, learned: 0 };
  for (const w of (Array.isArray(words) ? words : [])) out[stateOf(schedule, w.key)]++;
  return out;
}
