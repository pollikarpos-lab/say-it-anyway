// «Згадай фразу»: відкладене пригадування.
//
// Головне, що тут закріплено, — чесність підрахунку. Засвоєною
// вважається тільки та конструкція, яку людина пригадала САМА і
// ІНШОГО дня. Клацати «згадав» двадцять разів поспіль за один вечір
// не можна: так пам'ять не працює, і наші числа на пілоті були б
// вигадкою.

import test from 'node:test';
import assert from 'node:assert/strict';
import { dueCards, afterAnswer, stateOf, counts, dayKey, STEPS } from '../src/lib/recall.js';
import { readFileSync } from 'node:fs';

const DAY = 86400000;
const T0 = new Date('2026-12-27T10:00:00').getTime();
const W = (i, used = false) => ({ key: 'k' + i, en: 'E' + i, uk: 'U' + i, used, day: 1 });
const WORDS = [W(1), W(2), W(3), W(4), W(5)];

test('без розкладу всі картки доступні одразу', () => {
  const due = dueCards(WORDS, {}, T0, 3);
  assert.equal(due.length, 3);
  assert.ok(due.every(c => c.isNew));
});

test('картка без перекладу в пригадування не йде', () => {
  const due = dueCards([{ key: 'x', en: 'Only English' }], {}, T0, 3);
  assert.deepEqual(due, [], 'без українського значення немає з чого пригадувати');
});

test('проміжки ростуть: день, три, тиждень — і тоді засвоєно', () => {
  let s = {};
  let now = T0;
  const gaps = [];
  for (let i = 0; i < STEPS.length; i++) {
    s = afterAnswer(s, 'k1', true, now);
    gaps.push(Math.round((s.k1.due - now) / DAY));
    assert.equal(s.k1.done, false, 'до тижневої перерви ще рано казати «засвоєно»');
    now += (gaps[i] + 1) * DAY;
  }
  assert.deepEqual(gaps, STEPS);
  s = afterAnswer(s, 'k1', true, now);
  assert.equal(s.k1.done, true, 'пригадала і після тижневої перерви — засвоєно');
});

test('успіх ЗАРАХОВУЄТЬСЯ лише іншого дня', () => {
  let s = afterAnswer({}, 'k1', true, T0);
  assert.equal(s.k1.step, 1);
  // те саме того ж дня — крок не росте
  s = afterAnswer(s, 'k1', true, T0 + 3600000);
  assert.equal(s.k1.step, 1, 'двадцять «згадав» за вечір не роблять фразу засвоєною');
  s = afterAnswer(s, 'k1', true, T0 + DAY);
  assert.equal(s.k1.step, 2);
});

test('не згадав — повертаємо до початку, але без докору', () => {
  let s = afterAnswer({}, 'k1', true, T0);
  s = afterAnswer(s, 'k1', true, T0 + DAY);
  assert.equal(s.k1.step, 2);
  s = afterAnswer(s, 'k1', false, T0 + 2 * DAY);
  assert.equal(s.k1.step, 0);
  assert.equal(Math.round((s.k1.due - (T0 + 2 * DAY)) / DAY), STEPS[0], 'повертається завтра');
  assert.equal(s.k1.done, false);
});

test('до строку картка не показується', () => {
  const s = afterAnswer({}, 'k1', true, T0);
  const due = dueCards(WORDS, s, T0 + 3600000, 5);
  assert.ok(!due.some(c => c.key === 'k1'), 'щойно відповіли — не питаємо знову сьогодні');
  const later = dueCards(WORDS, s, T0 + DAY + 1000, 5);
  assert.ok(later.some(c => c.key === 'k1'), 'наступного дня повертається');
});

test('засвоєне більше не питаємо', () => {
  let s = {}; let now = T0;
  for (let i = 0; i <= STEPS.length; i++) { s = afterAnswer(s, 'k1', true, now); now += 10 * DAY; }
  assert.equal(s.k1.done, true);
  assert.ok(!dueCards(WORDS, s, now, 5).some(c => c.key === 'k1'));
});

test('прострочене показується раніше за свіже', () => {
  let s = afterAnswer({}, 'k1', true, T0 - 10 * DAY);   // давно прострочена
  s = afterAnswer(s, 'k2', true, T0 - DAY);              // прострочена вчора
  const due = dueCards(WORDS, s, T0 + 5 * DAY, 2);
  assert.equal(due[0].key, 'k1', 'хто чекає довше, той перший');
});

test('чотири стани рахуються окремо', () => {
  let s = afterAnswer({}, 'k1', false, T0);              // бачив, не згадав
  s = afterAnswer(s, 'k2', true, T0);                    // пригадав раз
  let now = T0;
  for (let i = 0; i <= STEPS.length; i++) { s = afterAnswer(s, 'k3', true, now); now += 10 * DAY; }
  assert.deepEqual(counts(WORDS, s), { new: 2, seen: 1, recalled: 1, learned: 1 });
  assert.equal(stateOf(s, 'k1'), 'seen');
  assert.equal(stateOf(s, 'k3'), 'learned');
  assert.equal(stateOf(s, 'k9'), 'new');
});

test('календарний день рахується за місцевим часом', () => {
  const ранок = new Date('2026-12-27T01:00:00').getTime();
  const вечір = new Date('2026-12-27T23:00:00').getTime();
  assert.equal(dayKey(ранок), dayKey(вечір));
  assert.notEqual(dayKey(вечір), dayKey(вечір + 2 * 3600000));
});

test('у логіці пригадування немає ні оцінок, ні серій', () => {
  const text = readFileSync(new URL('../src/lib/recall.js', import.meta.url), 'utf8')
    .replace(/\/\/.*$/gm, '');
  assert.ok(!/score|streak|rank|бал|відсот|rating/i.test(text),
    'пригадування нічого не оцінює');
});
