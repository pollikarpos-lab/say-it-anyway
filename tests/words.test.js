// «Твої слова» — екран, що збирає те, що людина вже проходила.
//
// Найнебезпечніше тут — приписати людині сказане. Позначка «ти це
// сказав» мусить спиратися на розбір, а не на те, що конструкцію
// показували. Це те саме правило, через яке з продукту прибрані бали.

import test from 'node:test';
import assert from 'node:assert/strict';
import { collectWords, collectPhrases, wordsSummary, reviewDeck, progressNumbers } from '../src/lib/words.js';
import { getLesson } from '../src/content/lessons.js';

const idsOf = (day, route) => getLesson(day, route).targets.map(t => t.id);

/** Стан людини, яка пройшла день 1 у «fear-7» і день 1 у «joy-7». */
function sampleState() {
  const fearDay1 = idsOf(1, 'fear-7');
  const joyDay1 = idsOf(1, 'joy-7');
  return {
    activeRoute: 'fear-7',
    completedDays: [1],
    lessons: { '1': { speechMs: 20_000, usedTargets: [fearDay1[0]] } },
    savedPhrases: [{ id: 'p2', text: 'I am scared but I am doing it', day: 1, at: 200 }],
    byRoute: {
      'joy-7': {
        completedDays: [1],
        lessons: { '1': { speechMs: 10_000, usedTargets: joyDay1 } },
        savedPhrases: [{ id: 'p1', text: 'One good thing happened today', day: 1, at: 100 }],
      },
    },
  };
}

test('беруться тільки пройдені дні', () => {
  const st = sampleState();
  const w = collectWords(st);
  assert.ok(w.length > 0);
  assert.deepEqual([...new Set(w.map(x => x.day))], [1], 'днів, крім першого, людина не проходила');
  assert.deepEqual([...new Set(w.map(x => x.routeId))].sort(), ['fear-7', 'joy-7']);
});

test('«ти це сказав» ставиться лише там, де розбір це знайшов', () => {
  const st = sampleState();
  const w = collectWords(st);
  const fear = w.filter(x => x.routeId === 'fear-7');
  const joy = w.filter(x => x.routeId === 'joy-7');
  assert.equal(fear.filter(x => x.used).length, 1, 'у першій темі вжито рівно одну');
  assert.equal(joy.filter(x => x.used).length, joy.length, 'у другій — усі три');

  // Найважливіша перевірка файлу: якщо розбір нічого не знайшов,
  // жодна конструкція не сміє вважатися сказаною.
  const silent = { ...st, lessons: { '1': { speechMs: 20_000, usedTargets: [] } }, byRoute: {} };
  assert.equal(collectWords(silent).every(x => !x.used), true);
});

test('у кожної конструкції є переклад, написаний редактором', () => {
  // Перекладів ми не вигадуємо: uk береться з уроку. Порожнє поле
  // означало б, що екран показує англійське без пояснення.
  for (const w of collectWords(sampleState())) {
    assert.ok(w.en && w.uk && w.example, w.key);
  }
});

test('власні речення збираються з усіх тем, новіші спершу — і без перекладу', () => {
  const p = collectPhrases(sampleState());
  assert.equal(p.length, 2);
  assert.equal(p[0].text, 'I am scared but I am doing it', 'новіша фраза перша');
  assert.equal(p[0].routeTitle.length > 0, true);
  // Речення людини ми не перекладаємо й не виправляємо.
  for (const x of p) assert.equal(x.uk, undefined);
});

test('підсумок рахує окремо показане й сказане', () => {
  const s = wordsSummary(sampleState());
  assert.equal(s.total, 6, 'два дні по три конструкції');
  assert.equal(s.used, 4, 'одна в першій темі плюс три в другій');
  assert.equal(s.phrases, 2);
  assert.ok(s.used <= s.total, 'сказаного не може бути більше, ніж показаного');
});

test('колода показує ВСЕ: незнайоме не можна сховати', () => {
  // Найдорожча помилка цього файлу. Колода складалася як «спершу
  // вжите, потім решта» і відрізалася до розміру — тобто поки вжитого
  // більше за колоду, невжите не показувалося ЖОДНОГО разу. Людина
  // повторювала те, що вже вміє, і не бачила того, чого не вміє.
  const w = [];
  for (let i = 0; i < 21; i++) {
    w.push({ key: 'k' + i, en: 'E' + i, uk: 'U' + i, example: 'x', used: i < 12, day: 1 });
  }
  const size = 7;
  const seen = new Set();
  let round = 0;
  for (let session = 0; session < Math.ceil(w.length / size); session++) {
    const deck = reviewDeck(w, size, round);
    round += deck.length;
    deck.forEach(x => seen.add(x.key));
  }
  assert.equal(seen.size, w.length,
    `за ${Math.ceil(w.length / size)} заходи має бути видно всі ${w.length}, а видно ${seen.size}`);
  assert.equal([...seen].filter(k => Number(k.slice(1)) >= 12).length, 9,
    'жодна невжита конструкція не має загубитися');

  assert.deepEqual(reviewDeck([], 7, 0), []);
  assert.equal(reviewDeck(w, 100, 0).length, w.length, 'більше, ніж є, колода не вигадує');
  assert.deepEqual(reviewDeck(null, 7, 0), []);
});

test('колода не починається щоразу з того самого місця', () => {
  const w = collectWords(sampleState());
  const first = reviewDeck(w, 4, 0);
  const second = reviewDeck(w, 4, first.length);
  assert.notDeepEqual(second.map(x => x.key), first.map(x => x.key),
    'наступного разу колода має зрушити');
});

test('числа на головній рахують усі теми, а не лише відкриту', () => {
  const n = progressNumbers(sampleState());
  assert.equal(n.days, 2, 'день у кожній із двох тем');
  assert.equal(n.seconds, 30, '20 секунд плюс 10');
  assert.equal(n.phrases, 2);

  const empty = progressNumbers({});
  assert.deepEqual(empty, { days: 0, seconds: 0, phrases: 0 });
});

test('число й форма слова збігаються', async () => {
  // «Ще 7 теми» прожило на головному екрані рівно доти, доки тем було
  // три: форма випадково збігалася. З восьмою темою рядок зламався.
  const { plural, countOf } = await import('../src/lib/plural.js');
  const form = (n) => plural(n, 'тема', 'теми', 'тем');
  assert.equal(form(1), 'тема');
  assert.equal(form(2), 'теми');
  assert.equal(form(4), 'теми');
  assert.equal(form(5), 'тем');
  assert.equal(form(7), 'тем');
  assert.equal(form(11), 'тем', 'одинадцять — не «тема»');
  assert.equal(form(12), 'тем');
  assert.equal(form(21), 'тема');
  assert.equal(form(22), 'теми');
  assert.equal(form(0), 'тем');
  assert.equal(countOf(7, 'тема', 'теми', 'тем'), '7 тем');
});
