// Хто має право витрачати гроші власника.
//
// ЗАДАЧА. Адреси /api/stt і /api/analyze платні: за кожен запит платить
// власник ключа. Досі їх боронила лише межа на кількість запитів із
// пристрою — а ідентифікатор пристрою надсилає сам клієнт, тож нове
// значення заголовка давало нове відро, і квоту можна було обходити
// скільки завгодно разів. Аудит 12.11.2026 назвав це першим пунктом.
//
// РІШЕННЯ, погоджене з власником: закритий пілот на 15–20 людей із
// персональними перепустками. Повноцінних акаунтів не робимо — вони не
// потрібні, щоб відповісти на єдине питання «чи цей запит оплачений».
//
// ЯК ЦЕ ПРАЦЮЄ. Перепустка — це рядок, підписаний секретом, який живе
// ТІЛЬКИ на сервері:
//
//     v1.<payload>.<підпис>        payload = {"id":"t07","exp":1234567890}
//
// Підробити її без секрету не можна, а перевірка не потребує ні бази, ні
// запиту кудись: сервер перераховує підпис. Ідентифікатор усередині
// потрібен рівно для одного — щоб конкретному тестувальникові можна було
// доступ відкликати.
//
// ЧОГО ЦЕ НЕ РОБИТЬ. Перепустку можна передати другові: це посилання, а
// не пароль, і людина за ним — не автентифікована особа. Для закритого
// пілоту цього досить: власник знає, кому дав яку перепустку, бачить
// витрати по кожній і може будь-яку з них погасити. Для продажу
// знадобляться справжні акаунти — і це свідомо відкладено.

const enc = new TextEncoder();

/** base64url без доповнення — щоб перепустка лишалася частиною URL. */
function b64url(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function unb64url(str) {
  const s = String(str).replace(/-/g, '+').replace(/_/g, '/');
  const pad = s.length % 4 ? '='.repeat(4 - (s.length % 4)) : '';
  const bin = atob(s + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmacKey(secret) {
  return crypto.subtle.importKey(
    'raw', enc.encode(String(secret)),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'],
  );
}

/** Чи ідентифікатор придатний: короткий, без двокрапок і сміття. */
export function validId(id) {
  return typeof id === 'string' && /^[A-Za-z0-9_-]{1,32}$/.test(id);
}

/**
 * Видає перепустку. Викликається тільки власником через окремий
 * ендпоінт, захищений ключем статистики.
 */
export async function mintPass(secret, id, days = 60) {
  if (!secret) throw new Error('немає секрету для підпису');
  if (!validId(id)) throw new Error('непридатний ідентифікатор');
  const exp = Date.now() + Math.max(1, Number(days) || 60) * 86400_000;
  const payload = b64url(enc.encode(JSON.stringify({ id, exp })));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(payload));
  return `v1.${payload}.${b64url(new Uint8Array(sig))}`;
}

/**
 * Перевіряє перепустку. Нічого не читає з бази — лише математика.
 *
 * Порівняння підписів іде через crypto.subtle.verify, а не через ===:
 * порівняння рядків завершується на першій розбіжності, і за часом
 * відповіді підпис можна добирати по байту.
 *
 * @returns {Promise<{ok:boolean, id?:string, reason?:string}>}
 */
export async function verifyPass(secret, pass, now = Date.now()) {
  if (!secret) return { ok: false, reason: 'no_secret' };
  if (typeof pass !== 'string' || pass.length > 512) return { ok: false, reason: 'malformed' };

  const parts = pass.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return { ok: false, reason: 'malformed' };

  let okSig = false;
  try {
    okSig = await crypto.subtle.verify(
      'HMAC', await hmacKey(secret), unb64url(parts[2]), enc.encode(parts[1]),
    );
  } catch { return { ok: false, reason: 'malformed' }; }
  if (!okSig) return { ok: false, reason: 'bad_signature' };

  let data;
  try { data = JSON.parse(new TextDecoder().decode(unb64url(parts[1]))); }
  catch { return { ok: false, reason: 'malformed' }; }

  if (!data || !validId(data.id)) return { ok: false, reason: 'malformed' };
  if (!Number.isFinite(data.exp) || data.exp < now) return { ok: false, reason: 'expired' };

  return { ok: true, id: data.id };
}

export async function ensureRevokedTable(db) {
  await db.exec(
    'CREATE TABLE IF NOT EXISTS revoked (pass_id TEXT PRIMARY KEY, at INTEGER NOT NULL)'
  );
}

/** Чи перепустку погашено. Помилку НЕ ховаємо — її обробляє викликач. */
export async function isRevoked(db, id) {
  const row = await db.prepare('SELECT 1 AS x FROM revoked WHERE pass_id = ?').bind(id).first();
  return !!row;
}

export async function revoke(db, id) {
  await db.prepare('INSERT OR REPLACE INTO revoked (pass_id, at) VALUES (?, ?)')
    .bind(id, Date.now()).run();
}

export async function unrevoke(db, id) {
  await db.prepare('DELETE FROM revoked WHERE pass_id = ?').bind(id).run();
}

/** Перепустка з заголовка запиту. */
export function passOf(request) {
  return request.headers.get('x-sia-pass') || '';
}
