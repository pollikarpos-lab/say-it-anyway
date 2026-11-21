// Яка саме збірка зараз працює.
//
// A7 з аудиту 12.11.2026. До цього версію не можна було дізнатися ніяк:
// у підвалі стояло жорстко вписане «v0.5», хоча package.json показував
// 0.15.0, а ім'я кешу містило Date.now() — тобто дві збірки з того
// самого коду були різні, і питання «що саме зараз у продакшені»
// не мало відповіді.
//
// Тепер відповідь одна й та сама в трьох місцях: ім'я кешу service
// worker, файл /version.json на сервері і рядок у підвалі застосунку.
// Усі три штампує scripts/build.mjs з коміту.

/** Те, що проставила збірка. Порожньо — значить, застосунок іде з коду. */
export function buildInfo(win) {
  const w = win || (typeof window !== 'undefined' ? window : {});
  const b = w.__SIA_BUILD__;
  return (b && typeof b === 'object') ? b : {};
}

/** Коротка підпис-версія для підвалу: «v0.15.0 · 7bba2ab997». */
export function buildLabel(info) {
  const b = info || {};
  if (!b.version) return 'версія з коду, без збірки';
  return b.sha ? `v${b.version} · ${b.sha}` : `v${b.version}`;
}

/**
 * Чи це збірка з незакомічених змін. Таку неможливо відтворити ні з
 * якого коміту, і на екрані це має бути видно, а не здогадуватися.
 */
export function isDirty(info) {
  return /\+dirty$/.test(String((info || {}).sha || ''));
}

/**
 * Порівняння того, що в застосунку, з тим, що лежить на сервері.
 *
 * Три різні відповіді, і плутати їх не можна:
 *   'same'    — збігається;
 *   'stale'   — на сервері інша збірка, у браузері стара оболонка;
 *   'unknown' — порівняти нема з чим (немає мережі, немає version.json,
 *               застосунок іде з коду). Це НЕ «все гаразд».
 */
export function compareBuilds(local, remote) {
  const a = (local || {}).stamp;
  const b = (remote || {}).stamp;
  if (!a || !b) return 'unknown';
  return a === b ? 'same' : 'stale';
}

/**
 * Читає /version.json поруч із застосунком. Будь-яка помилка — null:
 * перевірка версії не має права зламати екран налаштувань.
 */
export async function fetchLiveBuild(fetchImpl, url = './version.json') {
  const f = fetchImpl || (typeof fetch === 'function' ? fetch : null);
  if (!f) return null;
  try {
    // cache: 'no-store' обов'язково: інакше ми порівнюємо кеш із кешем.
    const res = await f(url, { cache: 'no-store' });
    if (!res || !res.ok) return null;
    const j = await res.json();
    return (j && typeof j === 'object' && j.stamp) ? j : null;
  } catch {
    return null;
  }
}

/**
 * Жорстке оновлення: викинути кеші оболонки, зняти service worker і
 * перезавантажитися. Даних людини це не чіпає — вони в localStorage,
 * а не в кеші.
 */
export async function forceRefresh(win) {
  const w = win || (typeof window !== 'undefined' ? window : {});
  try {
    if (w.caches && w.caches.keys) {
      const keys = await w.caches.keys();
      await Promise.all(keys.map(k => w.caches.delete(k)));
    }
  } catch { /* кеш може бути недоступний — не привід не перезавантажитись */ }
  try {
    if (w.navigator && w.navigator.serviceWorker) {
      const regs = await w.navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.unregister()));
    }
  } catch { /* те саме */ }
  try { w.location.reload(); } catch { /* у тестах location немає */ }
}
