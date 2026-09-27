import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  EQUIVALENT_GROUPS, normalizeFragment, emptySwapReason,
  revertSwap, dropEmptyCorrections,
} from '../src/lib/equivalents.js';
import { parseAnalysis } from '../worker/prompt.js';

// ── живий випадок 22.09.2026 ────────────────────────────────────────
// Перший запит після полагодження ключа повернув саме це.

test('живий випадок: «go for a walk → take a walk» не показується', () => {
  assert.equal(emptySwapReason('go for a walk', 'take a walk'), 'equivalent');
});

test('живий випадок: слід правки відкочується і в покращеному тексті', () => {
  const r = dropEmptyCorrections(
    [{ kind: 'natural', before: 'go for a walk', after: 'take a walk', why: 'природніше' }],
    'When I feel tired, I take a walk. It helps a little.',
  );
  assert.equal(r.corrections.length, 0);
  assert.equal(r.improved, 'When I feel tired, I go for a walk. It helps a little.');
  assert.equal(r.dropped, 1);
});

test('живий випадок цілком: parseAnalysis лишає текст людини недоторканим', () => {
  const transcript = 'When I feel tired, I go for a walk. It helps a little.';
  const out = parseAnalysis({
    corrections: [{ kind: 'natural', before: 'go for a walk', after: 'take a walk', why: 'Так звучить природніше.' }],
    improved: 'When I feel tired, I take a walk. It helps a little.',
    usedTargets: [],
    totalFound: 1,
  }, { transcript, targets: [] });

  assert.deepEqual(out.corrections, []);
  assert.equal(out.improved, transcript);
  // Лічильник теж не має права обіцяти неіснуюче.
  assert.equal(out.totalFound, 0);
});

// ── що саме вважається порожньою правкою ────────────────────────────

test('правка, яка нічого не змінює, — порожня', () => {
  assert.equal(emptySwapReason('used to talk', 'used to talk'), 'no-op');
  assert.equal(emptySwapReason('I go home', 'I go home.'), 'no-op');
  assert.equal(emptySwapReason('It Helps', 'it helps'), 'no-op');
});

test('скорочення й повна форма — не правка', () => {
  assert.equal(emptySwapReason('I am scared', "I'm scared"), 'no-op');
  assert.equal(emptySwapReason('I do not know', "I don't know"), 'no-op');
  assert.equal(emptySwapReason('it is hard', "it's hard"), 'no-op');
});

test('британське й американське написання — не правка', () => {
  assert.equal(emptySwapReason('my favourite place', 'my favorite place'), 'equivalent');
  assert.equal(emptySwapReason('I realise it now', 'I realize it now'), 'equivalent');
  assert.equal(emptySwapReason('I learnt a lot', 'I learned a lot'), 'equivalent');
});

test('рівноцінні ідіоми — не правка', () => {
  assert.equal(emptySwapReason('I talk to my mother', 'I talk with my mother'), 'equivalent');
  assert.equal(emptySwapReason('a lot of people', 'lots of people'), 'equivalent');
  assert.equal(emptySwapReason('I think that it helps', 'I think it helps'), 'equivalent');
});

// ── і, головне, чого фільтр НЕ сміє проковтнути ─────────────────────

test('справжні помилки лишаються', () => {
  for (const [b, a] of [
    ['I not know', "I don't know"],
    ['I feel myself small', 'I feel small'],
    ['I jealous', "I'm jealous"],
    ['it looks like easy', 'it looks easy'],
    ['I am agree', 'I agree'],
    ['I have 30 years', 'I am 30 years old'],
  ]) assert.equal(emptySwapReason(b, a), null, `${b} → ${a}`);
});

test('межа слова: пара всередині довшого слова не робить правку рівноцінною', () => {
  // Саме тому «got / gotten» у списку НЕМАЄ: без межі слова «gotten»
  // знаходилося б усередині «forgotten», і справжню граматичну правку
  // «I forgotten → I forgot» фільтр проковтнув би мовчки.
  //
  // Перевірка йде на підставленій групі, а не на бойовому списку. Інакше
  // вона проходила б із тієї причини, що пари в списку просто немає, —
  // тобто стерегла б ніщо. Це вже траплялося: перший варіант цього тесту
  // не впав, коли межу слова навмисно зламали.
  const risky = [['got', 'gotten']];
  assert.equal(emptySwapReason('I forgotten my keys', 'I forgot my keys', risky), null);
  assert.equal(emptySwapReason("I have got it", 'I have gotten it', risky), 'equivalent');
});

test('заміна однієї рівноцінної форми на іншу всередині справжньої правки не рятує її', () => {
  // Тут крім рівноцінної заміни є ще одна, справжня: «I not» → «I do not».
  assert.equal(emptySwapReason('I not go for a walk', 'I do not take a walk'), null);
});

// ── цілісність самого списку ────────────────────────────────────────

test('усі записи списку вже нормалізовані', () => {
  for (const group of EQUIVALENT_GROUPS) {
    assert.ok(group.length >= 2, `група з одного елемента: ${group}`);
    for (const item of group) {
      assert.equal(item, normalizeFragment(item), `запис не нормалізований: «${item}»`);
    }
  }
});

test('у списку немає повторів між групами', () => {
  const seen = new Map();
  for (const group of EQUIVALENT_GROUPS) {
    for (const item of group) {
      assert.equal(seen.has(item), false, `«${item}» трапляється у двох групах`);
      seen.set(item, group);
    }
  }
});

// ── дрібниці, на яких це могло б зламатися ──────────────────────────

test('відкат чіпає перше входження і не чіпає решту тексту', () => {
  assert.equal(
    revertSwap('I take a walk and then I take a bus', 'go for a walk', 'take a walk'),
    'I go for a walk and then I take a bus',
  );
});

test('відкат мовчить, якщо сліду правки в тексті немає', () => {
  assert.equal(revertSwap('Something else entirely', 'a', 'b'), 'Something else entirely');
});

test('порожні before або after не проходять як правка', () => {
  assert.equal(emptySwapReason('', 'take a walk'), 'no-op');
  assert.equal(emptySwapReason('go for a walk', ''), 'no-op');
});

test('кілька правок: справжня лишається, порожня зникає', () => {
  const r = dropEmptyCorrections([
    { kind: 'grammar', before: 'I not know', after: "I don't know", why: '' },
    { kind: 'natural', before: 'go for a walk', after: 'take a walk', why: '' },
  ], "I don't know. I take a walk.");
  assert.equal(r.corrections.length, 1);
  assert.equal(r.corrections[0].before, 'I not know');
  assert.equal(r.improved, "I don't know. I go for a walk.");
});

test('лічильник totalFound не росте від викинутих правок', () => {
  const out = parseAnalysis({
    corrections: [
      { kind: 'grammar', before: 'I not know', after: "I don't know", why: 'так' },
      { kind: 'natural', before: 'colour', after: 'color', why: 'так' },
    ],
    improved: "I don't know the color.",
    totalFound: 5,
  }, { transcript: 'I not know the colour.', targets: [] });

  assert.equal(out.corrections.length, 1);
  assert.equal(out.totalFound, 4);
});
