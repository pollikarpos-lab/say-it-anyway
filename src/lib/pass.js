// Перепустка закритого тесту на боці браузера.
//
// Людина отримує персональне посилання виду .../?pass=v1.…, і далі
// застосунок пам'ятає перепустку сам. Без неї він працює — просто без
// платного AI: розпізнавання й розбір ідуть за правилами, і на екрані це
// підписано. Це і є публічний демонстраційний режим.
//
// ЧОМУ ПЕРЕПУСТКА ПРИБИРАЄТЬСЯ З АДРЕСНОГО РЯДКА. Аудит слушно зауважив
// це про ключ статистики, і до перепустки воно стосується так само:
// адреса з нею осідає в історії браузера, в журналах, у чужому чаті,
// якщо людина скопіює посилання «подивися, що я знайшов». Тому одразу
// після збереження параметр стирається з адреси через replaceState —
// сторінка не перезавантажується, а посилання в руках у людини лишається
// робочим.

const KEY = 'sia.pass';

function store() {
  try { return window.localStorage; } catch { return null; }
}

/** Перепустка, збережена раніше. Порожній рядок означає «немає». */
export function getPass() {
  try { return store() ? (store().getItem(KEY) || '') : ''; } catch { return ''; }
}

export function hasPass() {
  return getPass().length > 0;
}

export function setPass(value) {
  const v = String(value || '').trim();
  if (!/^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(v)) return false;
  try { store() && store().setItem(KEY, v); return true; } catch { return false; }
}

/**
 * Позначка людини, зашита в перепустку.
 *
 * Навіщо. Прогрес лежить на сервері, але ключем до нього служить сама
 * перепустка — а вона в localStorage. Почистила браузер і загубила
 * посилання — тиждень роботи лишається на сервері недосяжним.
 *
 * Вихід простий: прогрес прив'язаний не до перепустки, а до цієї
 * позначки. Нове посилання з тією самою позначкою відмикає той самий
 * прогрес. Тому код варто показати людині заздалегідь.
 *
 * Сам по собі він нічого не відмикає: підпису в ньому немає.
 * Повертає порожній рядок, якщо перепустки немає або вона зіпсована.
 */
export function passId() {
  const part = getPass().split('.')[1];
  if (!part) return '';
  try {
    const s = part.replace(/-/g, '+').replace(/_/g, '/');
    const pad = s.length % 4 ? '='.repeat(4 - (s.length % 4)) : '';
    const data = JSON.parse(decodeURIComponent(escape(atob(s + pad))));
    return typeof data.id === 'string' ? data.id : '';
  } catch {
    return '';
  }
}

/** Стирається разом з усіма даними — інакше «видалити все» було б неправдою. */
export function clearPass() {
  try { store() && store().removeItem(KEY); } catch {}
}

/**
 * Забирає перепустку з адреси, зберігає її й прибирає параметр.
 * Повертає true, якщо саме цим викликом з'явилася нова перепустка.
 */
export function adoptPassFromUrl(loc = (typeof window !== 'undefined' ? window.location : null),
                                 hist = (typeof window !== 'undefined' ? window.history : null)) {
  if (!loc) return false;
  let url;
  try { url = new URL(loc.href); } catch { return false; }
  const raw = url.searchParams.get('pass');
  if (!raw) return false;

  const saved = setPass(raw);
  url.searchParams.delete('pass');
  try {
    hist && hist.replaceState && hist.replaceState(null, '',
      url.pathname + (url.search ? url.search : '') + url.hash);
  } catch { /* без replaceState просто лишиться в адресі */ }
  return saved;
}
