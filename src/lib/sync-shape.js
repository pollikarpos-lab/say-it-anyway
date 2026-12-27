// Що саме їде на сервер — і що лишається на телефоні.
//
// НАВІЩО ЦЕ ВЗАГАЛІ. Досі весь прогрес жив у пам'яті браузера. Для
// двадцяти знайомих це дрібниця. Для людини, яка заплатила і почистила
// кеш, це втрачений тиждень — і повернення грошей. Тому прогрес
// переїжджає на сервер, ключем служить та сама підписана перепустка.
//
// ГОЛОВНЕ РІШЕННЯ ЦЬОГО ФАЙЛУ — не технічне, а про довіру.
//
// У `CLAUDE.md` записано: відповіді користувача — найчутливіші дані в
// системі, і зберігаються вони лише за ОКРЕМОЮ згодою. Збережені фрази —
// це і є відповіді: власні речення людини про свою тривогу, самотність,
// кривду. Відправити їх на сервер «заодно з прогресом» означало б тихо
// порушити обіцянку, яку застосунок дає на екрані приватності.
//
// Тому синхронізується ТІЛЬКИ прогрес: які дні пройдені, де людина
// зараз, скільки секунд говорила, яку швидкість диктора обрала. Фрази,
// ім'я, край і нагадування лишаються на пристрої завжди.
//
// Фрази можна синхронізувати окремо — але тільки після явної згоди
// (`privacy.syncPhrases`), і людина вмикає її сама, розуміючи навіщо.

/** Поля, які їдуть на сервер завжди. Жодного вільного тексту людини. */
export const SYNCED_FIELDS = [
  'activeRoute', 'activeDay', 'completedDays', 'lessons',
  'speechRate', 'createdAt', 'onboarded', 'comfort', 'unlockAll',
];

/** Поля, які НЕ їдуть ніколи. Список навмисно явний — щоб його було видно. */
// «mode» (christian / open) — це позначка віри. Вона лишається на
// пристрої: синхронізувати переконання заради того, щоб після очищення
// браузера не перепитати один раз про тон, — поганий обмін.
export const NEVER_SYNCED = ['name', 'region', 'reminder', 'recordings', 'consent', 'mode', 'realTalk'];

/** Поля прогресу всередині одного маршруту. */
const ROUTE_FIELDS = ['activeDay', 'completedDays', 'lessons'];

const uniqNums = (a, b) =>
  [...new Set([...(a || []), ...(b || [])])].filter(Number.isFinite).sort((x, y) => x - y);

/**
 * Готує знімок для відправки.
 * @param {object} state — повний стан застосунку
 * @param {boolean} withPhrases — чи людина окремо дозволила фрази
 */
export function toServer(state, withPhrases = false) {
  const s = state || {};
  const out = {};
  for (const f of SYNCED_FIELDS) if (s[f] !== undefined) out[f] = s[f];

  out.byRoute = {};
  for (const [id, bucket] of Object.entries(s.byRoute || {})) {
    const b = bucket || {};
    const clean = {};
    for (const f of ROUTE_FIELDS) if (b[f] !== undefined) clean[f] = b[f];
    // savedPhrases всередині маршруту — та сама чутлива річ, що й зовні.
    if (withPhrases && Array.isArray(b.savedPhrases)) clean.savedPhrases = b.savedPhrases;
    out.byRoute[id] = clean;
  }

  if (withPhrases && Array.isArray(s.savedPhrases)) out.savedPhrases = s.savedPhrases;
  out.v = 1;
  return out;
}

/**
 * Зливає те, що прийшло з сервера, з тим, що вже є на пристрої.
 *
 * Правило злиття просте й на користь людини: **пройдений день лишається
 * пройденим.** Якщо вона закінчила день 3 на телефоні, а потім відкрила
 * застосунок на планшеті, де його немає, — день не має зникнути. Тому
 * для completedDays береться об'єднання, а не «чиє свіжіше».
 *
 * Для решти виграє свіжіше за часом. Фрази з сервера додаються до
 * місцевих, а не заміняють їх: загубити власне речення людини — найгірше,
 * що тут може статися.
 */
export function mergeFromServer(local, remote, { remoteNewer = false } = {}) {
  const l = local || {};
  const r = remote || {};
  const out = { ...l };

  for (const f of SYNCED_FIELDS) {
    if (r[f] === undefined) continue;
    if (f === 'completedDays') continue;
    if (f === 'activeDay') { out.activeDay = Math.max(Number(l.activeDay) || 1, Number(r.activeDay) || 1); continue; }
    if (f === 'lessons') { out.lessons = { ...(r.lessons || {}), ...(l.lessons || {}) }; continue; }
    if (remoteNewer || l[f] === undefined || l[f] === '' ) out[f] = r[f];
  }

  out.completedDays = uniqNums(l.completedDays, r.completedDays);

  out.byRoute = { ...(l.byRoute || {}) };
  for (const [id, rb] of Object.entries(r.byRoute || {})) {
    const lb = (l.byRoute || {})[id] || {};
    out.byRoute[id] = {
      ...lb,
      activeDay: Math.max(Number(lb.activeDay) || 1, Number((rb || {}).activeDay) || 1),
      completedDays: uniqNums(lb.completedDays, (rb || {}).completedDays),
      lessons: { ...((rb || {}).lessons || {}), ...(lb.lessons || {}) },
    };
    if (Array.isArray((rb || {}).savedPhrases)) {
      out.byRoute[id].savedPhrases = mergePhrases(lb.savedPhrases, rb.savedPhrases);
    }
  }

  if (Array.isArray(r.savedPhrases)) {
    out.savedPhrases = mergePhrases(l.savedPhrases, r.savedPhrases);
  }
  return out;
}

/** Фрази додаються, а не заміняються. Однакові тексти не дублюються. */
function mergePhrases(local = [], remote = []) {
  const out = [...(local || [])];
  const seen = new Set(out.map(p => String((p && p.text) || '').trim().toLowerCase()));
  for (const p of remote || []) {
    const key = String((p && p.text) || '').trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(p);
  }
  return out;
}
