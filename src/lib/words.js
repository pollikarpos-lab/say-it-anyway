// «Твої слова» — те, що в людини вже назбиралося.
//
// ЗВІДКИ ЦЕ ВЗЯЛОСЯ. У Learna словникові вправи будуються з історії
// розмов самої людини — це найсильніша ідея конкурента, і вона лягає
// рівно на нашу обіцянку: AI не придумує відповідь за мене. Але в них
// це вправи зі світської балачки з ботом, а в нас — те, що людина
// справді сказала про своє життя.
//
// ПРАВИЛО ЦЬОГО ФАЙЛУ: нічого не вигадувати. Переклад показуємо тільки
// там, де він написаний людиною-редактором (це конструкції уроку з
// полями en/uk). Для власних речень людини перекладу немає й не буде:
// ми не маємо права додумувати, що саме вона мала на увазі. Такі
// речення показуються як є — своїми словами, своєю мовою.
//
// Модуль чистий: ні DOM, ні сховища. Усе рахується зі стану.

import { getLesson, builtDays } from '../content/lessons.js';
import { ROUTES } from '../content/routes.js';

/**
 * Прогрес маршруту. Активний лежить у корені стану, решта — у byRoute.
 * Плутанина між цими двома місцями вже коштувала нам показу чужої
 * відповіді в іншій темі, тож дістаємо його в одному місці.
 */
function bucketOf(state, routeId) {
  const s = state || {};
  if ((s.activeRoute || 'fear-7') === routeId) return s;
  return (s.byRoute || {})[routeId] || {};
}

/**
 * Конструкції з ПРОЙДЕНИХ днів.
 *
 * `used: true` означає, що людина справді вжила цю конструкцію у своїй
 * відповіді — це записано розбором у lessons[day].usedTargets. Решта —
 * те, що їй показували, але вона не сказала. Різницю не ховаємо: саме
 * вона й робить список «твоїм», а не «списком з підручника».
 */
export function collectWords(state) {
  const out = [];
  for (const r of ROUTES) {
    const b = bucketOf(state, r.id);
    const done = b.completedDays || [];
    const meta = b.lessons || {};
    for (const day of builtDays(r.id)) {
      if (!done.includes(day)) continue;
      const L = getLesson(day, r.id);
      if (!L || !Array.isArray(L.targets)) continue;
      const used = new Set((meta[String(day)] || {}).usedTargets || []);
      for (const t of L.targets) {
        out.push({
          key: `${r.id}.${day}.${t.id}`,
          routeId: r.id, routeTitle: r.title, day,
          en: t.en, uk: t.uk, note: t.note, example: t.example,
          used: used.has(t.id),
        });
      }
    }
  }
  return out;
}

/** Власні речення людини, з усіх маршрутів, новіші спершу. */
export function collectPhrases(state) {
  const out = [];
  for (const r of ROUTES) {
    const b = bucketOf(state, r.id);
    for (const p of (b.savedPhrases || [])) {
      if (!p || !p.text) continue;
      out.push({ ...p, routeId: r.id, routeTitle: r.title });
    }
  }
  return out.sort((a, b) => (b.at || 0) - (a.at || 0));
}

/** Короткий підсумок для картки на головному екрані. */
export function wordsSummary(state) {
  const all = collectWords(state);
  return {
    total: all.length,
    used: all.filter(w => w.used).length,
    phrases: collectPhrases(state).length,
  };
}

/** Прокручування списку на `seed` позицій. Детерміноване. */
export function rotate(arr, seed = 0) {
  if (!Array.isArray(arr) || arr.length === 0) return [];
  const s = ((Math.trunc(seed) % arr.length) + arr.length) % arr.length;
  return arr.slice(s).concat(arr.slice(0, s));
}

/**
 * Колода на повторення.
 *
 * РАНІШЕ ТУТ БУЛА ПОМИЛКА, і дорога. Колода складалася як
 * `rotate(вжите).concat(rotate(невжите)).slice(0, size)` — задумано як
 * «спершу своє», а насправді як фільтр: коли вжитого набиралося більше
 * за розмір колоди, невжите не з'являлося ВЗАГАЛІ. На 21 конструкції,
 * з яких 12 вжиті, за шість заходів людина бачила ті самі 12 і жодної
 * з дев'яти незнайомих.
 *
 * Тому тепер — просте прокручування по всьому списку. За
 * ceil(n / size) заходів видно кожну конструкцію, і це перевірено
 * тестом. «Своє спершу» коштувало б нам того, заради чого повторення
 * взагалі існує.
 */
export function reviewDeck(words, size = 7, seed = 0) {
  const list = Array.isArray(words) ? words : [];
  if (list.length === 0) return [];
  return rotate(list, seed).slice(0, Math.max(0, size));
}

/**
 * Три числа для головного екрана: дні, секунди мовлення, свої фрази.
 *
 * Чому саме ці. Дні — видно щодня. Секунди — єдиний чесний доказ, що
 * стало легше говорити. Фрази — те, що лишилося після тижня. Балів,
 * відсотків і рівнів тут немає й не буде: їх прибрали свідомо, бо
 * оцінка людини — не наша справа.
 */
export function progressNumbers(state) {
  const s = state || {};
  let days = 0, ms = 0;
  for (const r of ROUTES) {
    const b = bucketOf(s, r.id);
    days += (b.completedDays || []).length;
    for (const l of Object.values(b.lessons || {})) ms += (l && l.speechMs) || 0;
  }
  return { days, seconds: Math.round(ms / 1000), phrases: collectPhrases(s).length };
}
