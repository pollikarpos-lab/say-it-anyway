// Мапа тем: вісім зупинок на одній дорозі замість двох списків.
//
// НАВІЩО. Досі на головній було два різні списки: замкнені теми в
// «Що далі» зі згорнутими деталями і перемикач пройдених тем. Людина
// бачила або порожнечу з замочками, або перелік. Шлях із восьми
// зупинок показує те саме, але як дорогу, якою вже пройдено частину.
//
// ЧОГО ТУТ НЕМАЄ. Ні мультяшного моря, ні фанфар, ні відсотків. Той
// самий спокійний тон, що й у решті застосунку: зміна візуальна, а не
// зміна продукту.
//
// Зірки біля зупинки — це факти, а не оцінка. Що саме вони означають,
// розказує stars.js.

import { h, icon } from '../lib/dom.js';
import { ROUTES } from '../content/routes.js';
import { builtDays } from '../content/lessons.js';
import { starsFor } from '../lib/stars.js';

/**
 * «★★☆» трьома знаками.
 *
 * Порожня зірка — саме ☆, а не бліда ★: різницю за кольором видно не
 * всім і не на сонці, а в нас аудиторія читає з телефона в транспорті.
 */
export function starRow(n) {
  return h('span.isle__stars',
    ...[0, 1, 2].map(i => (i < n ? h('span', '★') : h('i', '☆'))));
}

/**
 * Стан зупинки для людини.
 *  here   — тема, якою вона йде зараз
 *  open   — пройдена або відкрита (показовий режим, пройдений маршрут)
 *  locked — ще не відкрита
 */
export function islandState({ routeId, activeRoute, doneCount, showAll }) {
  if (routeId === activeRoute) return 'here';
  if (doneCount > 0 || showAll) return 'open';
  return 'locked';
}

export function islandMap({ state, showAll, doneIn, onPick }) {
  const activeRoute = state.activeRoute || 'fear-7';

  return h('.isles', ...ROUTES.map((r, i) => {
    const doneCount = (doneIn(r.id) || []).length;
    const kind = islandState({ routeId: r.id, activeRoute, doneCount, showAll });
    const { stars } = starsFor(state, r.id);
    const total = builtDays(r.id).length;

    const meta = kind === 'locked'
      ? 'Відкриється пізніше'
      : doneCount >= total ? 'Пройдено'
      : doneCount > 0 ? `${doneCount} з ${total} днів`
      : kind === 'here' ? 'Ти тут' : 'Можна почати';

    return h('button.isle' + (kind === 'here' ? '.is-here' : kind === 'locked' ? '.is-locked' : '')
      + (doneCount >= total ? '.is-done' : ''), {
      type: 'button',
      onclick: () => onPick(r.id, kind),
      'aria-label': `${r.title}. ${meta}.`,
    },
      h('.isle__dot', kind === 'locked' ? icon('lock', 18) : String(i + 1)),
      h('.isle__body',
        h('span.isle__name', r.title),
        h('span.isle__meta', meta),
        kind === 'locked' ? null : starRow(stars),
      ),
    );
  }));
}
