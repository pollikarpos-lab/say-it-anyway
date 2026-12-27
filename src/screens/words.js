import { h, icon } from '../lib/dom.js';
import { topbar, actionbar, primaryBtn, siteFoot } from '../app/ui.js';
import { collectWords, collectPhrases, wordsSummary, reviewDeck } from '../lib/words.js';
import { buildDeck, isCorrect, firstWrong, playable } from '../lib/build-sentence.js';
import { track } from '../lib/analytics.js';
import { plural } from '../lib/plural.js';

// Екран «Твої слова».
//
// Головне правило: тут немає жодного слова, якого людина не бачила в
// уроці, і жодного перекладу, якого не писав редактор. Власні речення
// людини показані як є — без розбору, без оцінки й без перекладу.
//
// Позначка «ти це сказав» ставиться тільки там, де розбір справді
// знайшов конструкцію у відповіді. Це те саме правило, через яке з
// застосунку прибрані бали: не хвалити за те, чого не було.

/** Маленька кнопка «прослухати». Своя, щоб не тягнути залежність з уроку. */
function speakBtn(tts, text, size = 17) {
  const b = h('button.speak', { type: 'button', 'aria-label': 'Прослухати: ' + text }, icon('speak', size));
  b.addEventListener('click', () => {
    b.classList.add('is-on');
    b.replaceChildren(h('.eq', h('i'), h('i'), h('i'), h('i')));
    tts.speak(text, { onend: () => { b.classList.remove('is-on'); b.replaceChildren(icon('speak', size)); } });
  });
  return b;
}

export function WordsScreen({ state, tts, onBack, onRound }) {
  const words = collectWords(state);
  const phrases = collectPhrases(state);
  const sum = wordsSummary(state);
  const canSpeak = !!(tts && tts.available && tts.available());

  const body = h('.flow.pad-bottom');
  const root = h('.screen', topbar({ onBack, title: 'Твої слова' }), body);

  // Місце в колоді ПЕРЕЖИВАЄ вихід з екрана.
  //
  // Раніше лічильник обнулявся щоразу, коли людина сюди заходила, — і
  // колода щоразу починалася з тих самих конструкцій. Тепер позиція
  // зберігається в стані, тож наступного дня повторення йде далі, а не
  // по колу.
  const practice = (state.practice && typeof state.practice === 'object') ? state.practice : {};
  let round = Number(practice.review) || 0;
  let buildRound = Number(practice.build) || 0;
  const remember = (kind, value) => { if (onRound) onRound(kind, value); };

  const wordCard = (w) => h('.phrase',
    h('.phrase__row',
      h('.phrase__en', w.en),
      canSpeak ? speakBtn(tts, w.en) : null,
    ),
    h('.phrase__uk', w.uk),
    h('.phrase__note', { style: { opacity: .85 } }, h('i', w.example)),
    h('.tiny', { style: { marginTop: '6px', opacity: .8 } },
      w.used
        ? h('b', { style: { color: 'var(--sage)' } }, '✓ ти це сказав')
        : `День ${w.day} — показували, але ти цього не сказав`),
  );

  function renderList() {
    const byRoute = new Map();
    for (const w of words) {
      if (!byRoute.has(w.routeId)) byRoute.set(w.routeId, { title: w.routeTitle, items: [] });
      byRoute.get(w.routeId).items.push(w);
    }

    body.replaceChildren(h('.wrap',
      h('p.eyebrow', { style: { marginTop: '18px' } }, 'З того, що ти вже проходив'),
      h('h1', { style: { fontSize: '1.9rem' } }, 'Твої ', h('em', 'слова.')),

      words.length === 0 && phrases.length === 0
        ? h('div',
            h('p.muted', 'Поки що порожньо. Тут збиратиметься те, що ти вже проходив: конструкції з пройдених днів і твої власні речення.'),
            h('p.caption', 'Перший день додасть сюди три конструкції.'))
        : h('div',
            h('.metric-row', { style: { marginTop: '14px' } },
              h('.metric', h('b', String(sum.used)), h('span', 'вжив у своїй відповіді')),
              h('.metric', h('b', String(sum.total)), h('span', 'конструкцій пройдено')),
            ),
            h('p.caption', { style: { marginTop: '-4px' } },
              'Друге число — те, що тобі показували. Перше — те, що ти справді сказав. Вони різні, і це нормально.'),
          ),

      words.length
        ? primaryBtn(`Повторити ${Math.min(7, words.length)} ${plural(Math.min(7, words.length), 'конструкцію', 'конструкції', 'конструкцій')}`,
            () => { track('words_review_started', {}); renderDeck(); }, { arrow: '→' })
        : null,

      // Складання речень окремою кнопкою, а не всередині уроку: урок і
      // так назвали заважким. Хто хоче пограти — заходить сам.
      words.filter(playable).length
        ? h('button.btn.btn--ghost.btn--center', {
            type: 'button', style: { marginTop: '8px' },
            onclick: () => { track('build_started', {}); renderBuild(); },
          }, 'Склади речення зі слів')
        : null,

      ...[...byRoute.values()].flatMap(g => [
        h('p.eyebrow', { style: { marginTop: '24px' } }, g.title),
        ...g.items.map(wordCard),
      ]),

      phrases.length ? h('div',
        h('p.eyebrow', { style: { marginTop: '26px' } }, 'Твої речення'),
        // Раніше тут було написано «ми їх не виправляємо — вони твої».
        // Насправді на збереження пропонується саме природніший
        // варіант. Думка твоя, формулювання підправлене — так і кажемо.
        h('p.tiny', { style: { marginBottom: '12px' } },
          'Думка тут твоя. Формулювання — природніший варіант, який ти сам обрав на екрані «Забрати з собою». Ми їх не перекладаємо.'),
        ...phrases.map(p => h('.layer.layer--you', { style: { marginBottom: '10px' } },
          h('p', { style: { marginBottom: '4px', fontFamily: 'var(--font-serif)', fontSize: '1.08rem' } }, p.text),
          h('.tiny', { style: { opacity: .8 } },
            `${p.routeTitle} · день ${p.day}`,
            p.edited === false ? ' · твої слова як є' : ''),
        )),
      ) : null,

      siteFoot(),
    ));
  }

  function renderDeck() {
    const deck = reviewDeck(words, 7, round);
    round += deck.length;
    remember('review', round);
    let i = 0;
    let open = false;

    const paint = () => {
      if (i >= deck.length) {
        body.replaceChildren(h('.wrap',
          h('p.eyebrow', { style: { marginTop: '18px' } }, 'Повторення'),
          h('h1', { style: { fontSize: '1.9rem' } }, 'Готово ', h('em', 'на сьогодні.')),
          h('p.muted', `Ти пройшов ${deck.length} ${plural(deck.length, 'конструкцію', 'конструкції', 'конструкцій')}. Наступного разу колода буде інша.`),
          h('p.caption', 'Повторення нічого не оцінює й нікуди не записується. Це просто спосіб ще раз почути своє.'),
          siteFoot(),
        ), actionbar(
          primaryBtn('Ще раз', () => renderDeck(), { arrow: '→' }),
          h('button.btn.btn--quiet', { type: 'button', onclick: renderList }, 'До списку'),
        ));
        return;
      }

      const w = deck[i];
      body.replaceChildren(h('.wrap',
        h('p.eyebrow', { style: { marginTop: '18px' } }, `${i + 1} з ${deck.length}`),
        h('.card', { style: { marginTop: '10px' } },
          h('.phrase__row',
            h('h2', { style: { fontSize: '1.5rem', marginBottom: 0 } }, w.en),
            canSpeak ? speakBtn(tts, w.en, 20) : null,
          ),
          open ? h('div',
            h('p.phrase__uk', { style: { marginTop: '12px', fontSize: '1.05rem' } }, w.uk),
            h('p.phrase__note', { style: { marginTop: '8px' } }, w.note),
            h('p.phrase__note', { style: { opacity: .85 } }, h('i', w.example)),
          ) : h('p.caption', { style: { marginTop: '14px', marginBottom: 0 } },
              'Згадай, як це українською. Тоді перевір себе.'),
        ),
        h('p.caption', { style: { marginTop: '12px' } },
          w.used ? 'Це ти вже казав сам.' : `${w.routeTitle} · день ${w.day}`),
        siteFoot(),
      ), actionbar(
        open
          ? primaryBtn('Далі', () => { i++; open = false; paint(); }, { arrow: '→' })
          : primaryBtn('Показати переклад', () => { open = true; paint(); }),
        h('button.btn.btn--quiet', { type: 'button', onclick: renderList }, 'Вийти зі списку'),
      ));
    };

    paint();
  }

  /** Де елемент був до перемальовування. */
  const rectOf = (ev) => {
    const el = ev && ev.currentTarget;
    return el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
  };

  /**
   * Програє шлях із попереднього місця в нове (FLIP).
   *
   * Поважає prefers-reduced-motion: там слово просто опиняється на
   * місці, і нічого не ламається. Web Animations API є в усіх
   * браузерах, які ми підтримуємо; якщо раптом немає — тихо нічого.
   */
  function flyTo(target, from) {
    if (!from) return;
    const el = typeof target === 'string' ? body.querySelector(target) : target;
    if (!el || typeof el.animate !== 'function') return;
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    } catch { /* немає matchMedia — рухаємо як є */ }
    const to = el.getBoundingClientRect();
    const dx = from.left - to.left, dy = from.top - to.top;
    if (!dx && !dy) return;
    el.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
      { duration: 160, easing: 'cubic-bezier(.22,.9,.3,1)' },
    );
  }

  /**
   * «Склади речення»: слова врозкид у правильний порядок.
   *
   * Чому саме порядок слів. У голові речення збирається українським
   * ладом — «я про роботу хвилююся». Англійська так не говорить, і це
   * бар'єр, якого не прибрати поясненням: його прибирає повторення.
   *
   * Чому тут немає ні очок, ні таймера, ні «спробуй швидше». Гратися
   * можна зі словами. З відповіддю людини про її страх — ні.
   */
  function renderBuild() {
    const deck = buildDeck(words, 5, buildRound);
    buildRound += deck.length;
    remember('build', buildRound);
    let i = 0;
    let placed = [];   // індекси взятих слів у порядку, у якому людина їх клала
    let checked = false;

    // Перше слово ставимо самі.
    //
    // Підказкою служить український переклад КОНСТРУКЦІЇ, а приклад
    // часто починається з чогось поза нею: «Remember: God has not
    // given us a spirit of fear.» Людина склала б правильне речення й
    // почула «ні» через слово, якого не було в підказці. Тому початок
    // даємо одразу — і заразом зникає питання «з чого починати».
    const seedFirst = (c) => {
      const k = c.mixed.findIndex(w => w === c.tokens[0]);
      placed = k >= 0 ? [k] : [];
      checked = placed.length === c.tokens.length;
    };

    const paint = () => {
      if (i >= deck.length) {
        body.replaceChildren(h('.wrap',
          h('p.eyebrow', { style: { marginTop: '18px' } }, 'Склади речення'),
          h('h1', { style: { fontSize: '1.9rem' } }, 'Готово ', h('em', 'на сьогодні.')),
          h('p.muted', `Ти склав ${deck.length} ${plural(deck.length, 'речення', 'речення', 'речень')}. Наступного разу вони будуть інші.`),
          h('p.caption', 'Нічого не оцінено й нікуди не записано. Це розминка перед тим, як сказати вголос.'),
          siteFoot(),
        ), actionbar(
          primaryBtn('Ще раз', () => { track('build_started', {}); renderBuild(); }, { arrow: '→' }),
          h('button.btn.btn--quiet', { type: 'button', onclick: renderList }, 'До списку'),
        ));
        return;
      }

      const c = deck[i];
      if (!placed.length && c.tokens.length > 1) seedFirst(c);
      const ok = checked && isCorrect(placed.map(k => c.mixed[k]), c.tokens);
      const bad = checked && !ok ? firstWrong(placed.map(k => c.mixed[k]), c.tokens) : -1;

      // ПАТЕРН OPEN UI «drag → direct manipulation», техніка FLIP.
      //
      // Раніше фішка зникала знизу й виникала вгорі: око не встигало
      // побачити, ЯКЕ слово переставили. Тепер слово перелітає зі
      // свого місця на нове за 160 мс. Перетягування пальцем ми не
      // беремо — у нас натискання, і воно лишається.
      const take = (k, ev) => {
        if (ok) return;
        const from = rectOf(ev);
        placed = [...placed, k];
        checked = placed.length === c.tokens.length;
        paint();
        flyTo('.sb__line .sb__w:last-of-type', from);
      };
      // Перше слово повернути не можна: воно не вибір людини, а початок.
      const back = (pos, ev) => {
        if (ok || pos === 0) return;
        const word = c.mixed[placed[pos]];
        const from = rectOf(ev);
        placed = placed.filter((_, n) => n !== pos);
        checked = false;
        paint();
        // Шукаємо слово, що повернулося до банку, за текстом.
        const back$ = [...body.querySelectorAll('.sb__bank .sb__w')]
          .find((b) => b.textContent === word);
        if (back$) flyTo(back$, from);
      };
      const hint = () => {
        // Підказка не показує все речення: вона ставить на місце рівно
        // одне слово — те, на якому людина спіткнулася.
        const pos = placed.length && bad >= 0 ? bad : placed.length;
        const need = c.tokens[pos];
        const free = c.mixed.map((w, k) => (placed.includes(k) ? null : k))
          .filter(k => k !== null && c.mixed[k] === need);
        const from = placed.slice(0, pos);
        const add = free.length ? free[0] : c.mixed.findIndex((w, k) => w === need && !from.includes(k));
        placed = add >= 0 ? [...from, add] : from;
        checked = placed.length === c.tokens.length;
        paint();
      };

      body.replaceChildren(h('.wrap',
        // Підказкою служить УКРАЇНСЬКИЙ переклад, а не англійська
        // конструкція: приклад часто містить її дослівно, і тоді
        // завдання зводиться до переписування з заголовка.
        h('p.eyebrow', { style: { marginTop: '18px' } }, `Речення ${i + 1} / ${deck.length}`),
        h('h2', { style: { fontSize: '1.3rem', marginTop: '6px' } }, c.uk),
        h('p.muted', { style: { marginBottom: '16px' } }, 'Збери англійське речення з цих слів.'),

        h('.sb',
          h('.sb__line' + (ok ? '.is-ok' : ''),
            placed.length
              ? placed.map((k, pos) => h('button.sb__w' + (bad === pos ? '.is-wrong' : ''), {
                  type: 'button', onclick: (ev) => back(pos, ev),
                }, c.mixed[k]))
              : h('span.sb__empty', 'Натискай слова знизу — вони стануть сюди'),
          ),
          h('.sb__bank', ...c.mixed.map((w, k) => placed.includes(k)
            ? null
            : h('button.sb__w', { type: 'button', onclick: (ev) => take(k, ev) }, w))),
        ),

        ok ? null : h('p.caption', { style: { marginTop: '12px', marginBottom: 0 } },
          'Натискай слова знизу — вони стануть у рядок. Перше вже на місці. Щоб забрати слово назад, торкнися його вгорі.'),

        checked && !ok ? h('p.caption', { style: { marginTop: '14px' } },
          'Ще не той порядок. Торкнися слова вгорі, щоб повернути його вниз.') : null,
        ok ? h('div', { style: { marginTop: '16px' } },
          h('.phrase__row',
            h('p', { style: { marginBottom: 0, fontFamily: 'var(--font-serif)', fontSize: '1.15rem' } }, c.example),
            canSpeak ? speakBtn(tts, c.example, 20) : null,
          ),
          h('p.caption', { style: { marginTop: '8px', marginBottom: 0 } },
            'А тепер скажи це вголос. Саме заради цього ми й складали.'),
        ) : null,
      ), actionbar(
        ok
          ? primaryBtn('Далі', () => {
              i++; placed = []; checked = false;  // наступна картка засіється сама
              if (i >= deck.length) track('build_finished', { count: deck.length });
              paint();
            }, { arrow: '→' })
          : h('button.btn.btn--ghost.btn--center', { type: 'button', onclick: hint }, 'Підказка'),
        h('button.btn.btn--quiet', { type: 'button', onclick: renderList }, 'Вийти'),
      ));
    };

    paint();
  }

  renderList();
  return root;
}
