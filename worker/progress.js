// Прогрес на сервері, ключем — підписана перепустка.
//
// Задача рівно одна: людина, яка почистила кеш або взяла інший телефон,
// не має втратити свій тиждень. Відкрила те саме посилання — побачила
// свій прогрес.
//
// ЧОГО ТУТ НЕМАЄ. Ні імені, ні краю, ні нагадувань, ні власних речень
// людини — що саме їде на сервер, вирішує `src/lib/sync-shape.js`, і там
// же пояснено чому. Сюди приходить уже очищений знімок.
//
// ЧОМУ НЕ ПАДАЄ УРОК. На відміну від платних запитів, збій цього сховища
// НЕ блокує нічого: прогрес і далі живе в браузері, а синхронізація
// просто не відбулася. Тут fail-closed був би шкідливий — він боронив би
// не гроші, а нічого.

/** Більше за це знімок прогресу бути не може. Запас десятикратний. */
export const MAX_PROGRESS_BYTES = 64 * 1024;

export async function ensureProgressTable(db) {
  await db.exec(
    'CREATE TABLE IF NOT EXISTS progress (' +
    'pass_id TEXT PRIMARY KEY, data TEXT NOT NULL, at INTEGER NOT NULL)'
  );
}

/** @returns {Promise<{data:object|null, at:number}>} */
export async function loadProgress(db, passId) {
  const row = await db.prepare('SELECT data, at FROM progress WHERE pass_id = ?')
    .bind(passId).first();
  if (!row || !row.data) return { data: null, at: 0 };
  try {
    return { data: JSON.parse(row.data), at: Number(row.at) || 0 };
  } catch {
    // Зіпсований рядок — не привід валити застосунок. Віддаємо порожнє,
    // наступне збереження його перезапише.
    return { data: null, at: 0 };
  }
}

export async function saveProgress(db, passId, data, now = Date.now()) {
  const text = JSON.stringify(data);
  if (text.length > MAX_PROGRESS_BYTES) {
    const err = new Error('progress_too_big');
    err.code = 'too_big';
    throw err;
  }
  await db.prepare(
    'INSERT INTO progress (pass_id, data, at) VALUES (?, ?, ?) ' +
    'ON CONFLICT(pass_id) DO UPDATE SET data = excluded.data, at = excluded.at'
  ).bind(passId, text, now).run();
  return { at: now };
}

/** Повне видалення — щоб «видалити всі дані» не було напівправдою. */
export async function deleteProgress(db, passId) {
  await db.prepare('DELETE FROM progress WHERE pass_id = ?').bind(passId).run();
}
