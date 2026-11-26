import { h, icon } from '../lib/dom.js';
import { topbar, actionbar, primaryBtn, siteFoot } from '../app/ui.js';
import { collectWords, collectPhrases, wordsSummary, reviewDeck } from '../lib/words.js';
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

export function WordsScreen({ state, tts, onBack }) {
  const words = collectWords(state);
  const phrases = collectPhrases(state);
  const sum = wordsSummary(state);
  const canSpeak = !!(tts && tts.available && tts.available());

  const body = h('.flow.pad-bottom');
  const root = h('.screen', topbar({ onBack, title: 'Твої слова' }), body);

  // Лічильник повторень живе лише поки відкритий екран: колода щоразу
  // прокручується, щоб не показувати ті самі сім конструкцій.
  let round = 0;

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

      ...[...byRoute.values()].flatMap(g => [
        h('p.eyebrow', { style: { marginTop: '24px' } }, g.title),
        ...g.items.map(wordCard),
      ]),

      phrases.length ? h('div',
        h('p.eyebrow', { style: { marginTop: '26px' } }, 'Твої речення'),
        h('p.tiny', { style: { marginBottom: '12px' } },
          'Це те, що ти сказав сам. Ми їх не перекладаємо й не виправляємо — вони твої.'),
        ...phrases.map(p => h('.layer.layer--you', { style: { marginBottom: '10px' } },
          h('p', { style: { marginBottom: '4px', fontFamily: 'var(--font-serif)', fontSize: '1.08rem' } }, p.text),
          h('.tiny', { style: { opacity: .8 } }, `${p.routeTitle} · день ${p.day}`),
        )),
      ) : null,

      siteFoot(),
    ));
  }

  function renderDeck() {
    const deck = reviewDeck(words, 7, round);
    round += deck.length;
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

  renderList();
  return root;
}
