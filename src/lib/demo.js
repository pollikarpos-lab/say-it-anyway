// Показовий режим із самого посилання.
//
// НАВІЩО. Коли застосунок показують людині, яка вирішує — блогеру,
// партнеру, айтішнику, — правило «одна сімка за раз» працює проти нас:
// вона бачить сім днів і назви решти тем, а всередину не потрапляє.
// Пояснювати «увімкни перемикач у налаштуваннях» теж погано: людина
// дивиться продукт п'ять хвилин і не має робити налаштувань.
//
// Тому посилання з ?all=1 вмикає показовий режим одразу. Для звичайного
// користувача нічого не змінюється: без параметра дні й теми
// відкриваються послідовно, як і раніше.
//
// Параметр стирається з адреси так само, як перепустка: щоб він не
// осідав в історії й у скопійованих посиланнях.

const TRUE_VALUES = new Set(['1', 'true', 'yes', 'on']);

/** Назви параметра, які вмикають показ усього. */
export const DEMO_PARAMS = ['all', 'demo'];

/** Чи просить адреса відкрити все. */
export function wantsAll(search) {
  try {
    const q = new URLSearchParams(String(search || '').replace(/^\?/, ''));
    return DEMO_PARAMS.some(k => TRUE_VALUES.has(String(q.get(k) || '').trim().toLowerCase()));
  } catch {
    return false;
  }
}

/** Та сама адреса без службових параметрів. Повертає рядок із «?» або ''. */
export function stripDemo(search) {
  try {
    const q = new URLSearchParams(String(search || '').replace(/^\?/, ''));
    for (const k of DEMO_PARAMS) q.delete(k);
    const rest = q.toString();
    return rest ? '?' + rest : '';
  } catch {
    return '';
  }
}

/**
 * Забирає параметр з адреси й каже, чи треба вмикати показовий режим.
 * @returns {boolean}
 */
export function adoptAllFromUrl(win) {
  const w = win || (typeof window !== 'undefined' ? window : null);
  if (!w || !w.location) return false;
  if (!wantsAll(w.location.search)) return false;
  try {
    const clean = w.location.pathname + stripDemo(w.location.search) + (w.location.hash || '');
    w.history.replaceState(null, '', clean);
  } catch { /* історія може бути недоступна — режим усе одно вмикаємо */ }
  return true;
}
