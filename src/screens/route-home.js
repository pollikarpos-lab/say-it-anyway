import { h, icon } from '../lib/dom.js';
import { getRoute, ROUTES } from '../content/routes.js';
import { isDayUnlocked, builtDays, routeComplete } from '../content/lessons.js';
import { siteFoot, primaryBtn, sheet } from '../app/ui.js';
import { islandMap, starRow } from './island-map.js';
import { starsFor, starFacts } from '../lib/stars.js';
import { progressNumbers, wordsSummary } from '../lib/words.js';
import { plural, countOf } from '../lib/plural.js';
import { track } from '../lib/analytics.js';
import { ANSWERS, LABEL } from '../lib/real-talk.js';

export function RouteScreen({ state, onOpenDay, onSettings, onProgress, onWords, onSwitchRoute, draft, onResumeDraft, onDropDraft, realTalk }) {
  const routeId = state.activeRoute || 'fear-7';
  const ROUTE = getRoute(routeId);
  const BUILT = builtDays(routeId);
  // Скільки днів пройдено в КОЖНОМУ маршруті — щоб не пропонувати
  // почати те, що вже почате, і показати, що чекає.
  const doneIn = (id) => ((state.byRoute || {})[id] || (id === routeId ? state : {})).completedDays || [];
  const done = new Set(state.completedDays || []);
  const greet = state.name ? `Вітаю, ${state.name}` : 'Вітаю';
  const finished = routeComplete(state.completedDays || [], routeId);
  const totalMs = Object.values(state.lessons || {}).reduce((a, l) => a + (l.speechMs || 0), 0);

  // Три числа, які видно щодня. Беруться з усіх маршрутів разом: тиждень,
  // пройдений місяць тому в іншій темі, нікуди не подівся.
  //
  // Чому саме ці три й жодного четвертого. Дні — проста правда. Секунди
  // мовлення — єдиний чесний доказ, що говорити стало легше. Свої фрази —
  // те, що лишилося після тижня. Балів, відсотків і рівнів тут немає:
  // вони прибрані з продукту свідомо, і цей екран їх не повертає.
  // У показовому режимі теми теж відкриті. Правило «одна сімка за раз»
  // лишається для звичайного користувача: без цього перемикача (або без
  // ?all=1 у посиланні) наступна тема відчиняється тільки після сьомого
  // дня. Але людині, яка оцінює продукт за п'ять хвилин, замкнені теми
  // показують не дисципліну, а порожнечу.
  const showAll = finished || !!state.unlockAll;

  const nums = progressNumbers(state);
  const words = wordsSummary(state);

  // Віконце зупинки: обіцянка теми, її зірки й сім днів. Замкнену
  // показуємо так само повно — мовчати про те, що попереду, означає
  // виглядати застосунком на тиждень.
  let dialog = null;
  const closeIsle = () => { if (dialog) { dialog.remove(); dialog = null; } };
  const openIsle = (id, kind) => {
    const r = ROUTES.find(x => x.id === id);
    if (!r) return;
    if (kind === 'locked') track('route_peeked', { route: id });
    const { stars } = starsFor(state, id);
    closeIsle();
    dialog = sheet({
      title: r.title,
      body: h('div',
        h('p.tiny', { style: { marginBottom: '10px' } }, r.promise),
        starRow(stars),
        h('ul.starfacts', ...starFacts(state, id).map(f =>
          h('li' + (f.got ? '' : '.no'), h('b', f.got ? '★' : '☆'), h('span', f.text)))),
        h('p.eyebrow', { style: { marginTop: '16px' } }, 'Сім днів'),
        h('ol.peek__days', ...r.days.map(d => h('li', d.title))),
      ),
      actions: [
        kind === 'locked'
          ? h('p.tiny', { style: { marginBottom: '10px' } }, 'Відкриється після сьомого дня цієї теми.')
          : (id === (state.activeRoute || 'fear-7')
              ? null
              : primaryBtn('Перейти до цієї теми',
                  () => { closeIsle(); onSwitchRoute && onSwitchRoute(id); }, { arrow: '→' })),
        h('button.btn.btn--quiet', { type: 'button', onclick: closeIsle }, 'Закрити'),
      ].filter(Boolean),
      onClose: closeIsle,
    });
    root.appendChild(dialog);
  };

  const root = h('.screen',
    h('header.topbar',
      h('.topbar__spacer'),
      h('.topbar__title', ROUTE.title),
      h('button.iconbtn', { type: 'button', onclick: onSettings, 'aria-label': 'Налаштування' }, icon('gear')),
    ),
    h('.flow.pad-bottom', h('.wrap',
      h('p.eyebrow', { style: { marginTop: '22px' } }, greet),
      finished
        ? h('h1', { style: { fontSize: '1.95rem' } }, 'Маршрут ', h('em', 'пройдено.'))
        : h('h1', { style: { fontSize: '1.95rem' } }, 'Твій маршрут ', h('em', 'на 7 днів.')),
      h('p.muted', { style: { marginBottom: finished ? '18px' : '24px' } },
        finished
          ? 'Сім днів, сім розмов уголос. Будь-який день можна пройти ще раз — відповідь буде інша.'
          : ROUTE.promise),

      // НЕЗАВЕРШЕНИЙ УРОК — ПЕРШИМ, ЩО ВИДНО.
      //
      // Раніше перезавантаження просто скидало урок, і людина мовчки
      // втрачала записану відповідь. Тепер вона бачить це одразу й
      // продовжує з того самого місця — записувати заново не треба.
      //
      // Це не лише лагодить втрату. Людина, яка відкрила застосунок
      // наступного дня, бачить конкретне незакінчене діло, а не загальне
      // «продовжуй» — а це і є те, заради чого вона повертається.
      (draft && !finished) ? h('.card.card--lift', { style: { marginBottom: '22px' } },
        h('p.eyebrow', 'Не завершено'),
        h('h3', { style: { marginTop: '2px' } }, `День ${draft.day} лишився посередині`),
        h('p.tiny', { style: { marginBottom: '14px' } },
          draft.transcript
            ? 'Твоя відповідь збережена — записувати заново не треба.'
            : 'Можна продовжити з того самого кроку.'),
        primaryBtn(`Продовжити день ${draft.day}`, onResumeDraft, { arrow: '→' }),
        h('button.btn.btn--quiet', { type: 'button', onclick: onDropDraft },
          'Почати цей день заново'),
      ) : null,

      // ДЕНЬ 6: ЧИ СКАЗАЛА ЛЮДИНА ЦЕ ЖИВІЙ ЛЮДИНІ.
      //
      // Єдине питання про те, що сталося поза застосунком. Стоїть вище
      // за числа, бо це важливіше за будь-яке число. Жодна з трьох
      // відповідей не є програшем, і після відповіді питання зникає
      // назавжди — повторно не нагадуємо.
      realTalkCard(realTalk),

      // ДНІ — ОДРАЗУ ПІД ШАПКОЮ.
      //
      // Доступний день — єдина дія, заради якої людина відкрила
      // застосунок. Він стояв під числами, трофеєм і мапою, тобто за
      // екран прокручування. Усе, що пояснює й підбадьорює, тепер
      // нижче: спершу те, що можна зробити, потім те, що вже зроблено.
      h('.route', ...ROUTE.days.map(d => {
        const isDone = done.has(d.day);
        const built = BUILT.includes(d.day);
        const isReady = built && isDayUnlocked(d.day, state.completedDays || [], state.unlockAll, routeId);
        const cls = isDone ? 'is-done' : isReady ? 'is-active' : 'is-locked';
        return h(`button.day.${cls}`, {
          type: 'button',
          disabled: !isReady,
          onclick: isReady ? () => onOpenDay(d.day) : undefined,
          'aria-label': `День ${d.day}: ${d.title}${isReady || isDone ? '' : built ? ' — відкриється далі' : ' — готується'}`,
        },
          h('.day__rail',
            h('.day__node', isDone ? icon('check', 18) : isReady ? String(d.day) : icon('lock', 15)),
            h('.day__line'),
          ),
          h('.day__card',
            h('.day__title', `День ${d.day}. ${d.title}`),
            // Для ще не написаних днів посилання немає, і голий прочерк у рядку
            // виглядає як забуте поле. Показуємо тільки те, що справді є.
            h('.day__meta', d.ref && d.ref !== '—' ? [d.ref, ' · ', d.subtitle] : d.subtitle),
            isReady || isDone
              ? h('.tiny', { style: { marginTop: '8px' } }, d.blurb)
              : built
                ? h('.tiny', { style: { marginTop: '8px' } }, `Відкриється, коли пройдеш день ${d.day - 1}.`)
                : h('.tiny', { style: { marginTop: '8px' } }, 'Ще готується — контент цього дня не написаний.'),
            isDone ? h('span.pill.pill--ok', { style: { marginTop: '10px' } }, 'Пройдено')
                   : isReady ? h('span.pill', { style: { marginTop: '10px' } }, 'Доступний зараз') : null,
          ),
        );
      })),

      h('.card', { style: { marginTop: '10px' } },
        h('p.eyebrow', 'Як побудований маршрут'),
        h('p.tiny', { style: { marginBottom: 0 } },
          'День 1 — тільки повторення за диктором: перше натискання мікрофона там, де помилитися неможливо. День 2 — власне речення з готової рамки. Дні 3–6 — відкриті відповіді: теперішнє, минуле, майбутнє, розмова з людиною. День 7 — монолог на півтори хвилини й порівняння з днем 3. Порівнюємо саме ці два дні: обидва — однакові відкриті відповіді.'),
      ),

      h('button.btn.btn--ghost.btn--center', { type: 'button', onclick: onProgress, style: { marginTop: '4px' } }, 'Мій прогрес'),
      h('button.btn.btn--quiet', { type: 'button', onclick: onWords }, 'Твої слова'),
      // Числа показуємо лише тому, кому є що показати: три нулі першого
      // дня — це не мотивація, а докір.
      nums.days > 0 ? h('div', { style: { marginBottom: '22px' } },
        h('.metric-row',
          h('.metric', h('b', String(nums.days)), h('span', nums.days === 1 ? 'день пройдено' : 'днів пройдено')),
          h('.metric', h('b', fmtSpoken(nums.seconds)), h('span', 'говорив англійською')),
          h('.metric', h('b', String(nums.phrases)), h('span', nums.phrases === 1 ? 'своя фраза' : 'своїх фраз')),
        ),
        words.total ? h('button.btn.btn--ghost.btn--center', {
          type: 'button', onclick: onWords, style: { marginTop: '10px' },
        }, words.used
          ? `Твої слова — ${words.used} з ${words.total} ти вже сказав`
          : `Твої слова — ${countOf(words.total, 'конструкція', 'конструкції', 'конструкцій')}`) : null,
      ) : null,

      finished ? h('.trophy', { style: { marginBottom: '22px' } },
        h('.trophy__eyebrow', 'Сім днів'),
        h('p.trophy__text', { style: { fontSize: '1.2rem' } },
          totalMs
            ? `Разом ти говорив англійською ${Math.round(totalMs / 60000)} хв ${Math.round((totalMs % 60000) / 1000)} с.`
            : 'Ти пройшов усі сім днів.'),
        h('p.trophy__foot', 'Тиждень тому цих розмов не було.'),
      ) : null,

      // МАПА ТЕМ.
      //
      // Раніше тут було два різні списки: згорнуті анонси замкнених тем
      // і окремий перемикач пройдених. Людина бачила або порожнечу з
      // замочками, або перелік. Тепер це один шлях із восьми зупинок,
      // де видно, де вона зараз і що попереду.
      //
      // Правило «одна сімка за раз» не змінилося: замкнена зупинка
      // відкриває віконце з обіцянкою й переліком днів, але не впускає.
      // Дотик до неї так само рахується як сигнал інтересу.
      ROUTES.length > 1 ? h('div', { style: { marginTop: '22px', marginBottom: '8px' } },
        // У показовому режимі це сказано вголос: людина має знати, що
        // бачить усе відкритим не тому, що пройшла.
        h('p.eyebrow', showAll && !finished ? 'Шлях — показовий режим' : 'Шлях'),
        h('p.tiny', { style: { marginBottom: '10px' } },
          showAll
            ? `${countOf(ROUTES.length, 'тема', 'теми', 'тем')}, по сім днів кожна. Можна йти в будь-якому порядку.`
            : `${countOf(ROUTES.length, 'тема', 'теми', 'тем')}, по сім днів кожна. Наступна відкриється, коли пройдеш цю.`),
        islandMap({ state, showAll, doneIn, onPick: openIsle }),
      ) : null,

      siteFoot(),
    )),
  );
  return root;
}

/** «2 хв 15 с» для довгого, «45 с» для короткого. Без дробів. */
function realTalkCard(rt) {
  if (!rt) return null;
  if (rt.reply) {
    return h('.card.card--lift', { style: { marginBottom: '22px' } },
      h('p.eyebrow', 'День 6'),
      h('p', { style: { marginBottom: 0, fontSize: '1.02rem' } }, rt.reply));
  }
  return h('.card.card--lift', { style: { marginBottom: '22px' } },
    h('p.eyebrow', 'День 6'),
    h('h3', { style: { marginTop: '2px' } }, 'Вдалося сказати це живій людині?'),
    rt.line ? h('p.tiny', { style: { marginBottom: '14px' } },
      'Фраза була: ', h('b', rt.line)) : null,
    h('p.tiny', { style: { marginBottom: '14px' } },
      'Питаємо один раз і більше не нагадуємо. Правильної відповіді тут немає.'),
    // Рамка тут не прикраса: без неї три відповіді читаються як текст,
    // а не як те, що можна натиснути. Та сама причина, що й у --line-strong.
    ...ANSWERS.map(a => h('button.btn.btn--ghost.btn--center', {
      type: 'button', onclick: () => rt.onAnswer(a), style: { marginBottom: '8px' },
    }, LABEL[a])),
  );
}

function fmtSpoken(seconds) {
  const s = Math.max(0, Math.round(seconds || 0));
  if (s < 60) return `${s} с`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r ? `${m} хв ${r} с` : `${m} хв`;
}
