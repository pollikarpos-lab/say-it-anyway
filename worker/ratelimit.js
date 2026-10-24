// Межа на кількість запитів з одного пристрою.
//
// ЩО САМЕ ЦЕ ЗАКРИВАЄ. Адреси /api/stt і /api/analyze видно будь-кому, хто
// відкрив застосунок: вони просто в коді сторінки. Досі їх ніщо не
// обмежувало, тож простий скрипт у циклі витрачав би чужі гроші на
// OpenAI, поки не скінчиться баланс. Для власника це виглядало б як
// раптово мертвий застосунок посеред тижня — рівно те, що вже сталося
// одного разу з мертвим ключем.
//
// ЧОГО ЦЕ НЕ ЗАКРИВАЄ, і про це треба казати чесно: той, хто відкрив наш
// застосунок у браузері, може повторити його запити вручну й витратити
// стільки, скільки витратила б одна старанна людина. Проти цього
// допоможе лише підписаний пропуск, і це наступний крок. Зараз мета
// скромніша: зробити зловживання НЕВИГІДНИМ, а не неможливим.
//
// ЧОМУ НЕ ЧЕРЕЗ ЗАГОЛОВОК Origin. Здавалося б, досить вимагати свій
// Origin — але браузер НЕ надсилає його для запитів на власний сайт.
// Саме тому `sameOrigin()` пропускає запит без цього заголовка, і це не
// недогляд, а необхідність: затягнувши тут, ми відрізали б усіх
// справжніх користувачів і нікого більше.

/** Скільки запитів дозволено одному пристрою. Із десятикратним запасом. */
export const LIMITS = {
  // Один урок — це два запити: розпізнавання і розбір. Навіть день із
  // кількома перезаписами це 8–10. Шістдесят за годину людина не набере
  // ніколи, а скрипт упреться за хвилину.
  perHour: 60,
  perDay: 200,
};

export async function ensureUsageTable(db) {
  await db.exec(
    'CREATE TABLE IF NOT EXISTS usage (' +
    'id INTEGER PRIMARY KEY AUTOINCREMENT, ' +
    'who TEXT NOT NULL, at INTEGER NOT NULL)'
  );
  await db.exec('CREATE INDEX IF NOT EXISTS usage_who_at ON usage (who, at)');
}

/**
 * Хто робить запит. Спершу ідентифікатор пристрою, який надсилає наш
 * клієнт; якщо його немає — IP. IP сам по собі поганий ключ (ціла сім'я
 * або офіс сидять під одним), тому межі й поставлені з таким запасом.
 */
export function callerOf(request) {
  const dev = request.headers.get('x-sia-device');
  if (dev && /^[A-Za-z0-9_-]{6,64}$/.test(dev)) return 'd:' + dev;
  const ip = request.headers.get('cf-connecting-ip') || '';
  return 'i:' + (ip || 'unknown');
}

/**
 * Перевіряє межу й рахує цей запит.
 *
 * ВАЖЛИВО: будь-яка помилка бази — це НЕ привід відмовити людині.
 * Запобіжник, який при власній поломці валить продукт, шкідливіший за
 * загрозу, від якої він боронить. Тому при збої сховища ми пропускаємо
 * запит і пишемо це в лог.
 *
 * @returns {Promise<{ok:boolean, scope?:string, used?:number, limit?:number}>}
 */
export async function checkAndCount(db, who, now = Date.now(), limits = LIMITS) {
  if (!db) return { ok: true };
  const HOUR = 3600_000, DAY = 86400_000;
  try {
    const row = await db.prepare(
      'SELECT ' +
      'SUM(CASE WHEN at > ? THEN 1 ELSE 0 END) AS h, ' +
      'SUM(CASE WHEN at > ? THEN 1 ELSE 0 END) AS d ' +
      'FROM usage WHERE who = ? AND at > ?'
    ).bind(now - HOUR, now - DAY, who, now - DAY).first();

    const h = Number((row && row.h) || 0);
    const d = Number((row && row.d) || 0);
    if (h >= limits.perHour) return { ok: false, scope: 'hour', used: h, limit: limits.perHour };
    if (d >= limits.perDay) return { ok: false, scope: 'day', used: d, limit: limits.perDay };

    await db.prepare('INSERT INTO usage (who, at) VALUES (?, ?)').bind(who, now).run();
    // Прибирання старого: рядки, старші за добу, нікому не потрібні.
    // Робимо зрідка, щоб не платити за це на кожному запиті.
    if (Math.random() < 0.02) {
      await db.prepare('DELETE FROM usage WHERE at < ?').bind(now - DAY).run();
    }
    return { ok: true, used: d + 1, limit: limits.perDay };
  } catch (err) {
    console.error('ratelimit_storage_failed', (err && err.name) || 'unknown');
    return { ok: true };
  }
}

/**
 * Чи межі ввімкнені. Вимикач живе у змінній середовища, щоб власник міг
 * зняти обмеження з панелі Cloudflare за півхвилини й БЕЗ деплою — якщо
 * раптом виявиться, що вони заважають справжнім людям. Запобіжник без
 * аварійного вимикача — сам по собі ризик.
 */
export function limitsEnabled(env) {
  return String((env && env.LIMITS_OFF) || '') !== '1';
}
