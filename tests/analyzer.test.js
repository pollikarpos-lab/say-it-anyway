import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMockLlm, detectTargets } from '../src/providers/mock.js';
import { LESSON_DAY3 as L } from '../src/content/lesson-day3.js';

const llm = createMockLlm({ thinkMs: 0, jitterMs: 0 });
const analyze = (t) => llm.analyze({ transcript: t, targets: L.targets });

test('показує не більше трьох корекцій', async () => {
  const r = await analyze(L.demoTranscript);
  assert.ok(r.corrections.length <= 3);
  assert.ok(r.totalFound > r.corrections.length, 'у демо-тексті помилок більше, ніж показано');
});

test('корекції покривають різні категорії, найважливіше першим', async () => {
  const r = await analyze(L.demoTranscript);
  const kinds = r.corrections.map(c => c.kind);
  assert.equal(new Set(kinds).size, kinds.length, 'категорії не повторюються');
  assert.equal(kinds[0], 'clarity', 'перша корекція — та, що заважає зрозуміти');
});

test('покращена версія НЕ змінює зміст', async () => {
  const src = "This week I very worry about my daughter school. I not know what to do.";
  const r = await analyze(src);
  for (const w of ['week', 'daughter', 'school', 'know', 'do']) {
    assert.ok(r.improved.includes(w), `втрачено слово: ${w}`);
  }
  assert.ok(!/Bog|God|pray|молитв/i.test(r.improved), 'у розбір не додано нічого духовного');
});

test('правила застосовуються послідовно (залежні виправлення)', async () => {
  const r = await analyze('so now it out from my hands');
  assert.ok(r.improved.includes("it's out of my hands"), r.improved);
});

test('порожній і короткий ввід не ламають розбір', async () => {
  for (const s of ['', '   ', 'ok']) {
    const r = await analyze(s);
    assert.ok(Array.isArray(r.corrections));
    assert.equal(typeof r.improved, 'string');
  }
});

test('цільові конструкції рахуються лише коли вжиті правильно', () => {
  assert.deepEqual(detectTargets("I'm worried about money", L.targets), ['worried']);
  assert.deepEqual(detectTargets("I can't stop to think about it", L.targets), []);
  assert.deepEqual(detectTargets("I can't stop thinking about it", L.targets), ['cantstop']);
  assert.deepEqual(detectTargets("it's out of my hands", L.targets), ['outofhands']);
  assert.deepEqual(detectTargets('I have a cat', L.targets), []);
});

test('текст без відомих помилок не отримує вигаданих корекцій', async () => {
  const r = await analyze("I am fine. Everything is good today.");
  assert.equal(r.corrections.length, 0);
});

test('день 2: рамкове речення розбирається правильно', async () => {
  const { LESSON_DAY2 } = await import('../src/content/lesson-day2.js');
  const r = await llm.analyze({ transcript: LESSON_DAY2.demoTranscript, targets: LESSON_DAY2.targets });
  assert.ok(r.improved.includes('for a walk'), r.improved);
  assert.ok(r.improved.includes('It helps'), r.improved);
  assert.ok(r.improved.includes('anxious'), 'зміст збережено');
});

test('правильно зібране рамкове речення не отримує правок', async () => {
  const r = await analyze('When I feel anxious, I go for a walk. It helps a little.');
  assert.equal(r.corrections.length, 0);
});

test('правило третьої особи не ламає інфінітив', async () => {
  const r = await analyze('It helps me to go for a walk.');
  assert.equal(r.corrections.length, 0, JSON.stringify(r.corrections));
});

test('день 4: минулий час розбирається правильно', async () => {
  const { LESSON_DAY4 } = await import('../src/content/lesson-day4.js');
  const r = await llm.analyze({ transcript: LESSON_DAY4.demoTranscript, targets: LESSON_DAY4.targets });
  assert.ok(r.improved.includes("didn't have"), r.improved);
  assert.ok(r.improved.includes("now it's better"), r.improved);
  assert.ok(r.improved.includes('a very hard time'), r.improved);
  assert.deepEqual(r.usedTargets, ['gotthrough'], 'зараховуємо тільки те, що справді сказано');
});

test('день 5: will розбирається правильно', async () => {
  const { LESSON_DAY5 } = await import('../src/content/lesson-day5.js');
  const r = await llm.analyze({ transcript: LESSON_DAY5.demoTranscript, targets: LESSON_DAY5.targets });
  assert.ok(r.improved.includes('will call') && !r.improved.includes('will to call'), r.improved);
  assert.ok(r.improved.includes('he says no'), r.improved);
  assert.ok(r.usedTargets.includes('iwill') && r.usedTargets.includes('figureout'));
  assert.ok(!r.usedTargets.includes('evenif'), 'even if не звучало — не зараховуємо');
});

test('слоти корекцій добираються до трьох, а не пропадають', async () => {
  // три помилки однієї й тієї ж категорії все одно мають показатися
  const r = await analyze("I will to go. He say no. It help me.");
  assert.ok(r.corrections.length >= 2, JSON.stringify(r.corrections));
  assert.ok(r.corrections.length <= 3);
});

test('правило will не чіпає іменник після will', async () => {
  const r = await analyze('I will talk to him tomorrow.');
  assert.equal(r.corrections.length, 0);
});

test('розбір чесно позначений як демонстраційний', async () => {
  const r = await analyze('I not know');
  assert.equal(r.isDemo, true);
  assert.equal(r.provider, 'rule-based');
});

/* Знайдено власником на живих реченнях 18.09.2026. Обидва рази розбір
   мовчав саме на цільовій конструкції того дня — і пропонував зберегти
   помилку на згадку. Ці перевірки стережуть, щоб не повторилося. */
test('will + минула форма виправляється (день 5: I will…)', async () => {
  const { createMockLlm } = await import('../src/providers/mock.js');
  const llm = createMockLlm({ thinkMs: 0, jitterMs: 0 });
  for (const [bad, good] of [
    ['I will called them this week.', 'I will call them this week.'],
    ['I will went there.', 'I will go there.'],
    ['I will told her tomorrow.', 'I will tell her tomorrow.'],
  ]) {
    const r = await llm.analyze({ transcript: bad, targets: [] });
    assert.equal(r.improved, good);
  }
});

test('will + початкова форма НЕ псується', async () => {
  const { createMockLlm } = await import('../src/providers/mock.js');
  const llm = createMockLlm({ thinkMs: 0, jitterMs: 0 });
  for (const ok of [
    'I will call them this week.',
    'It will be called something else.',
    'I will have finished by Friday.',
    'I will need more time.',
    'I will feed the dog.',
    'I will succeed.',
  ]) {
    const r = await llm.analyze({ transcript: ok, targets: [] });
    assert.equal(r.improved, ok, `зіпсовано правильне речення: ${ok}`);
  }
});

test('теперішній стан виправляється (день 3: I\'m worried about…)', async () => {
  const { createMockLlm } = await import('../src/providers/mock.js');
  const llm = createMockLlm({ thinkMs: 0, jitterMs: 0 });
  const r = await llm.analyze({ transcript: 'I worried about my owner.', targets: [] });
  assert.equal(r.improved, "I'm worried about my owner.");
});

test('законний минулий час лишається недоторканим', async () => {
  const { createMockLlm } = await import('../src/providers/mock.js');
  const llm = createMockLlm({ thinkMs: 0, jitterMs: 0 });
  const t = 'I worried about it yesterday, but now it is fine.';
  const r = await llm.analyze({ transcript: t, targets: [] });
  assert.equal(r.improved, t);
});

/* Знайдено на ПЕРШОМУ живому запиті до справжньої моделі, 19.09.2026.
   Модель зарахувала «I'm worried about» людині, яка сказала «I worried
   about»: конструкція з'явилася лише після її ж правки. Промпт це прямо
   забороняв. Отже, метрика не може спиратися на слово моделі — тільки
   на сирий текст і на код. */
test('конструкція не зараховується, якщо в сирому тексті її немає', async () => {
  const { detectTargets } = await import('../src/providers/mock.js');
  const L3 = (await import('../src/content/lesson-day3.js')).LESSON_DAY3;

  const raw = 'I worried about my work and I will called them tomorrow.';
  assert.deepEqual(detectTargets(raw, L3.targets), [],
    'у сирому тексті немає жодної цільової конструкції — має бути порожньо');

  const fixed = "I'm worried about my work and I will call them tomorrow.";
  assert.ok(detectTargets(fixed, L3.targets).includes('worried'),
    'у виправленому тексті конструкція є — але зараховувати треба не його');
});

test('«I can’t remember the last time» лишається в теперішньому часі', async () => {
  // «last time» у реченні — ще не минулий час. У сталій конструкції
  // «I can't remember the last time I slept» людина не пам'ятає ЗАРАЗ,
  // і розбір за правилами перетворював її на «I couldn't remember» —
  // тобто ламав саме ту конструкцію, якої вчить день 3 маршруту
  // «Коли сил немає». Знайшов це тест «розбір не ламає конструкцію».
  const { createMockLlm } = await import('../src/providers/mock.js');
  const llm = createMockLlm({ thinkMs: 0, jitterMs: 0 });

  const kept = await llm.analyze({
    transcript: 'These days I work two jobs. I can’t remember the last time I slept eight hours.',
    targets: [],
  });
  assert.ok(/can(?:'|’)t remember the last time/i.test(kept.improved), kept.improved);

  // І навпаки: там, де минуле справді названо, правило має лишитися.
  const fixed = await llm.analyze({
    transcript: 'Before this week I can’t say it out loud.',
    targets: [],
  });
  assert.ok(/couldn(?:'|’)t say/i.test(fixed.improved), fixed.improved);
});
