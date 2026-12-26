// Зірки за сміливість.
//
// Тут закріплено не механіка, а межа: зірки називають те, що сталося,
// і ніколи не оцінюють людину. Найважливіші перевірки — останні дві:
// зірка не зникає і ніхто нікого ні з ким не порівнює.

import test from 'node:test';
import assert from 'node:assert/strict';
import { starsFor, starFacts, totalStars, SPOKEN_FOR_STAR } from '../src/lib/stars.js';
import { ROUTES } from '../src/content/routes.js';
import { builtDays } from '../src/content/lessons.js';
import { recordAnswer } from '../src/lib/real-talk.js';
import { readFileSync } from 'node:fs';

const ALL = builtDays('fear-7');
const lessons = (n) => Object.fromEntries(
  ALL.slice(0, n).map(d => [String(d), { completed: true, speechMs: 30000 }]));

const st = (over = {}) => ({
  activeRoute: 'fear-7', completedDays: [], lessons: {}, byRoute: {}, ...over,
});

test('нічого не пройдено — зірок немає, і це не докір', () => {
  const s = starsFor(st(), 'fear-7');
  assert.equal(s.stars, 0);
  assert.equal(s.done, false);
});

test('перша зірка — за пройдену тему', () => {
  const s = starsFor(st({ completedDays: ALL }), 'fear-7');
  assert.equal(s.stars, 1);
});

test('друга зірка — за те, що говорив уголос, а не писав текстом', () => {
  const мало = starsFor(st({ completedDays: ALL, lessons: lessons(SPOKEN_FOR_STAR - 1) }), 'fear-7');
  assert.equal(мало.stars, 1, 'текстом пройдений тиждень — це теж тиждень, але не друга зірка');
  const досить = starsFor(st({ completedDays: ALL, lessons: lessons(SPOKEN_FOR_STAR) }), 'fear-7');
  assert.equal(досить.stars, 2);
});

test('третя зірка — тільки за розмову з живою людиною', () => {
  const base = st({ completedDays: ALL, lessons: lessons(7) });
  assert.equal(starsFor(base, 'fear-7').stars, 2);
  assert.equal(starsFor(recordAnswer(base, 'partly'), 'fear-7').stars, 2,
    '«частково» лишає дві зірки й нічого не відбирає');
  assert.equal(starsFor(recordAnswer(base, 'no'), 'fear-7').stars, 2);
  assert.equal(starsFor(recordAnswer(base, 'yes'), 'fear-7').stars, 3);
});

test('зірки не перескакують: розмова без пройденої теми не дає третьої', () => {
  const s = starsFor(recordAnswer(st(), 'yes'), 'fear-7');
  assert.equal(s.stars, 0);
  assert.equal(s.told, true, 'факт лишається фактом, навіть коли зірки ще немає');
});

test('теми рахуються окремо одна від одної', () => {
  const s = st({
    completedDays: ALL, lessons: lessons(7),
    byRoute: { 'alone-7': { completedDays: [1, 2], lessons: {} } },
  });
  assert.equal(starsFor(s, 'fear-7').stars, 2);
  assert.equal(starsFor(s, 'alone-7').stars, 0);
});

test('підпис до зірок — факти, а не оцінка', () => {
  const facts = starFacts(st({ completedDays: ALL, lessons: lessons(7) }), 'fear-7');
  assert.equal(facts.length, 3);
  assert.deepEqual(facts.map(f => f.got), [true, true, false]);
  for (const f of facts) {
    assert.ok(
      !/добре|погано|правильн|помилк|рівень|бал|відсот/i.test(f.text),
      `підпис оцінює людину: ${f.text}`
    );
  }
});

test('усього зірок рівно по три на тему', () => {
  assert.deepEqual(totalStars(st()), { got: 0, max: ROUTES.length * 3 });
});

test('у логіці зірок немає ні втрати, ні порівняння з іншими', () => {
  const text = readFileSync(new URL('../src/lib/stars.js', import.meta.url), 'utf8')
    .replace(/\/\/.*$/gm, '');
  assert.ok(!/lose|lost|streak|rank|leader|відня|втрат|згор/i.test(text),
    'зірка не може зникнути, і рейтингу бути не повинно');
});
