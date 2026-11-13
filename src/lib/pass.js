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
