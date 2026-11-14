// Скільки дозволено витратити — і що робити, коли облік зламався.
//
// ЩО ЗМІНИЛОСЯ Й ЧОМУ. Попередня версія рахувала запити так: спершу
// SELECT, скільки вже було, потім INSERT. Між цими двома кроками
// проходили паралельні запити, і межу можна було перевищити просто
// надіславши десяток одночасно. Гірше: будь-яка помилка бази означала
// «пропустити запит», бо запобіжник не мав права валити живих людей.
//
// Аудит 12.11.2026 показав, чому це неправильно саме тут, і власник
// погодився з розворотом: при відкритому платному ендпоінті ціна збою
// обліку — чужі гроші без стелі. Тому тепер:
//
//  1. Лічильник росте ОДНИМ атомарним запитом (INSERT ... ON CONFLICT
//     DO UPDATE ... RETURNING), тож паралельні запити не обганяють
//     одне одного.
//  2. Збій обліку БЛОКУЄ платний запит (fail-closed). Безкоштовна
//     частина застосунку працює далі — уроки, тексти, диктор, розбір
//     за правилами. Людина бачить, що саме AI тимчасово недоступний.
//  3. Є глобальна межа на добу — на випадок, коли перепустки розійшлися
//     ширше, ніж планувалося.
//  4. Є аварійне вимкнення платних функцій однією змінною.
//
// ХВИЛИННЕ ВІКНО І «ПАРАЛЕЛЬНІСТЬ». Справжнього обмеження одночасних
// викликів тут немає: Worker живе в багатьох ізолятах, спільного
// лічильника в пам'яті не існує. Замість цього стоїть межа на хвилину —
// вона обмежує сплеск, а отже й паралельність на практиці. Називаю це
// прямо, щоб ніхто не прочитав «concurrency limit» там, де його немає.

/** Межі на одну перепустку. Один урок — два запити; день із
 *  перезаписами — 8–10. Числа лишають десятикратний запас людині й
 *  упираються в скрипт за хвилину. */
export const LIMITS = { perMinute: 12, perHour: 60, perDay: 200 };

/** Скільки платних запитів дозволено ВСІМ разом за добу. */
export const DEFAULT_GLOBAL_DAY = 1500;

export const GLOBAL = 'GLOBAL';

export async function ensureQuotaTable(db) {
  await db.exec(
    'CREATE TABLE IF NOT EXISTS quota (' +
    'who TEXT NOT NULL, bucket TEXT NOT NULL, ' +
    'n INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL, ' +
    'PRIMARY KEY (who, bucket))'
  );
}

/** Назви вікон, у які потрапляє мить `now`. */
export function buckets(now = Date.now()) {
  return {
    minute: 'm:' + Math.floor(now / 60_000),
    hour: 'h:' + Math.floor(now / 3600_000),
    day: 'd:' + Math.floor(now / 86400_000),
  };
}

const BUMP =
  'INSERT INTO quota (who, bucket, n, at) VALUES (?, ?, 1, ?) ' +
  'ON CONFLICT(who, bucket) DO UPDATE SET n = n + 1, at = excluded.at ' +
  'RETURNING n';

/**
 * Рахує цей запит і каже, чи він у межах.
 *
 * Лічильник росте ДО перевірки — свідомо. Інакше між перевіркою і
 * записом лишається щілина, заради закриття якої все це й переписано.
 * Наслідок: відхилений запит теж полічений. Це робить межу трохи
 * суворішою за номінал, і для захисту гаманця так і треба.
 *
 * @returns {Promise<{ok:boolean, scope?:string, used?:number, limit?:number}>}
 */
export async function countAndCheck(db, who, {
  now = Date.now(), limits = LIMITS, globalDay = DEFAULT_GLOBAL_DAY, perUser = true,
  countGlobal = true,
} = {}) {
  if (!db) return { ok: false, scope: 'storage', reason: 'no_db' };
  const b = buckets(now);

  // Глобальна стеля — про ГРОШІ. Безкоштовні маршрути (синхронізація
  // прогресу) її не рухають: інакше збереження прогресу з'їдало б ліміт,
  // призначений для запитів в OpenAI, і людина лишалася б без розбору
  // через те, що застосунок справно зберігав її прогрес.
  const stmts = countGlobal ? [db.prepare(BUMP).bind(GLOBAL, b.day, now)] : [];
  if (perUser) {
    stmts.push(
      db.prepare(BUMP).bind(who, b.minute, now),
      db.prepare(BUMP).bind(who, b.hour, now),
      db.prepare(BUMP).bind(who, b.day, now),
    );
  }

  // batch виконується однією транзакцією — усі лічильники рухаються
  // разом або жоден.
  const res = await db.batch(stmts);
  const nth = (i) => {
    const r = res[i];
    const row = r && (r.results ? r.results[0] : r);
    return Number((row && row.n) || 0);
  };

  const off = countGlobal ? 1 : 0;
  if (countGlobal) {
    const g = nth(0);
    if (g > globalDay) return { ok: false, scope: 'global', used: g, limit: globalDay };
  }

  if (perUser) {
    const [m, h, d] = [nth(off), nth(off + 1), nth(off + 2)];
    if (m > limits.perMinute) return { ok: false, scope: 'minute', used: m, limit: limits.perMinute };
    if (h > limits.perHour) return { ok: false, scope: 'hour', used: h, limit: limits.perHour };
    if (d > limits.perDay) return { ok: false, scope: 'day', used: d, limit: limits.perDay };
  }

  return { ok: true, used: countGlobal ? nth(0) : 0, limit: globalDay };
}

/** Прибирання старих вікон. Викликається зрідка, не на кожному запиті. */
export async function sweepQuota(db, now = Date.now()) {
  await db.prepare('DELETE FROM quota WHERE at < ?').bind(now - 2 * 86400_000).run();
}

/**
 * Аварійне вимкнення ПЛАТНИХ функцій. Одна змінна в панелі Cloudflare —
 * і жоден запит не піде в OpenAI, а застосунок далі працює на правилах.
 * Без такого вимикача власник міг би зупинити витрати тільки видаленням
 * ключа, тобто поломкою.
 */
export function aiEnabled(env) {
  return String((env && env.AI_OFF) || '') !== '1';
}

/**
 * Чи діють ОСОБИСТІ квоти.
 *
 * Межу звужено свідомо: раніше LIMITS_OFF=1 знімав перевірки цілком, і
 * аудит справедливо назвав це дірою — вимикач налагодження відчиняв
 * платний ендпоінт назовні. Тепер він знімає тільки особисті межі.
 * Перевірка перепустки і глобальна добова стеля не вимикаються ним
 * ніколи.
 */
export function perUserLimitsEnabled(env) {
  return String((env && env.LIMITS_OFF) || '') !== '1';
}

/** Глобальна добова стеля; налаштовується без деплою. */
export function globalDayCap(env) {
  const n = Number((env && env.AI_DAILY_CAP) || 0);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_GLOBAL_DAY;
}
