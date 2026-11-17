// Коли незавершений урок варто пропонувати далі.
//
// Винесено окремо від app.js з однієї причини: це правило, а не деталь
// показу, і його треба перевіряти тестом. Поки воно жило серед коду, що
// вимагає браузера, тест доводилося пропускати — а пропущений тест не
// стереже нічого.

/** Скільки живе чернетка. Через півтори доби людина вже не пам'ятає, про що говорила. */
export const DRAFT_TTL_MS = 36 * 3600_000;

/**
 * Повертає чернетку, якщо її доречно пропонувати, інакше null.
 *
 * Чотири причини НЕ пропонувати, і кожна з них — про те, щоб застосунок
 * не виглядав дурним:
 *  — дня вже немає або чернетка порожня;
 *  — чернетка з іншого маршруту: людина перемкнула тему;
 *  — день уже пройдено — пропонувати «продовжити» зроблене безглуздо;
 *  — чернетка стара.
 */
export function usableDraft(state, now = Date.now(), ttl = DRAFT_TTL_MS) {
  const st = state || {};
  const d = st.draft;
  if (!d || !d.day) return null;
  if (d.route && st.activeRoute && d.route !== st.activeRoute) return null;
  if ((st.completedDays || []).includes(d.day)) return null;
  if (!Number.isFinite(d.savedAt) || now - d.savedAt > ttl) return null;
  return d;
}

/**
 * Знімок уроку для збереження.
 *
 * АУДІО НЕ ЗБЕРІГАЄТЬСЯ НІКОЛИ — ні тут, ні деінде. Воно живе в пам'яті
 * вкладки й зникає разом з нею, і це обіцяно на екрані згоди.
 */
export function draftOf(lessonState, routeId, now = Date.now()) {
  const { audioBlob, ...rest } = lessonState || {};
  return { ...rest, route: routeId, savedAt: now };
}

/** Чи є в уроці що зберігати. Перший крок порожнього уроку — ні. */
export function worthSaving(lessonState) {
  const ls = lessonState || {};
  return !!(ls.transcript || ls.step);
}
