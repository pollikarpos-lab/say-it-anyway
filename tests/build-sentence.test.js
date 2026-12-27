// «Склади речення»: слова врозкид у правильний порядок.
//
// Перевіряється не стільки механіка, скільки обіцянки: нічого не
// вигадується понад те, що людина проходила; перемішане ніколи не
// збігається з правильним; і в грі немає нічого, що оцінює людину.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  tokenize, scramble, isCorrect, firstWrong, playable, buildDeck, MIN_WORDS, MAX_WORDS,
} from '../src/lib/build-sentence.js';
import { ROUTES } from '../src/content/routes.js';
import { getLesson, builtDays } from '../src/content/lessons.js';
import { readFileSync } from 'node:fs';

const W = (example, used = false) => ({ key: 'k', en: 'x', uk: 'х', example, used, day: 1 });

test('речення ріжеться на слова, розділові знаки лишаються при слові', () => {
  assert.deepEqual(tokenize("I'm worried about losing my job."),
    ["I'm", 'worried', 'about', 'losing', 'my', 'job.']);
  assert.deepEqual(tokenize('   '), []);
});

test('перемішане НІКОЛИ не збігається з правильним', () => {
  const t = tokenize('I have been carrying this alone for months.');
  for (let seed = 0; seed < 400; seed++) {
    const m = scramble(t, seed);
    assert.equal(m.length, t.length, 'жодне слово не загубилося');
    assert.deepEqual([...m].sort(), [...t].sort(), 'слова ті самі');
    assert.ok(m.some((w, i) => w !== t[i]), `seed ${seed}: показали вже складене речення`);
  }
});

test('одне слово перемішувати нема чого, і це не падіння', () => {
  assert.deepEqual(scramble(['Hello']), ['Hello']);
  assert.deepEqual(scramble([]), []);
});

test('однакові слова не ламають перевірку', () => {
  const t = tokenize('It is what it is.');
  assert.equal(isCorrect(['It', 'is', 'what', 'it', 'is.'], t), true);
  assert.equal(isCorrect(['it', 'is', 'what', 'It', 'is.'], t), false);
});

test('перша розбіжність знаходиться саме там, де вона є', () => {
  const t = ['I', 'can', 'do', 'this'];
  assert.equal(firstWrong(['I', 'can', 'do', 'this'], t), -1);
  assert.equal(firstWrong(['I', 'do', 'can', 'this'], t), 1);
  assert.equal(firstWrong([], t), -1, 'порожнє — ще не помилка, людина лише почала');
});

test('надто короткі й надто довгі речення в гру не беруться', () => {
  assert.equal(playable(W('I am tired.')), false);
  assert.equal(playable(W('a '.repeat(MAX_WORDS + 1))), false);
  assert.equal(playable(W('I have been carrying this alone.')), true);
  assert.equal(playable({ en: 'x' }), false);
});

test('приклад із кількох речень у гру не потрапляє', () => {
  // «That's the whole sentence. That's it. I'm scared.» — вісім фішок,
  // дві однакові, три речення. Таке не складеш, його можна тільки
  // вгадати підказками.
  assert.equal(playable(W("That's the whole sentence. That's it. I'm scared.")), false);
  assert.equal(playable(W('I am afraid, but I am saying it anyway.')), true);
  assert.equal(playable(W('Can you say that again, please?')), true);
  assert.equal(playable(W('Why do we do that? I never asked.')), false);
  assert.equal(playable(W('I keep thinking about it...')), true, 'три крапки в кінці — це одне речення');
});

test('колода показує ВСЕ придатне, а не лише вжите', () => {
  // Та сама помилка, що була в reviewDeck: поділ на «вжите / решту»
  // працював як фільтр, і незнайомі речення не з'являлися взагалі.
  const w = [];
  for (let i = 0; i < 20; i++) {
    w.push({ key: 'k' + i, en: 'E', uk: 'U', used: i < 12,
      example: 'I have been saying this thing out loud ' + i + '.' , day: 1 });
  }
  const size = 5;
  const seen = new Set();
  let round = 0;
  for (let session = 0; session < Math.ceil(w.length / size); session++) {
    const deck = buildDeck(w, size, round);
    round += deck.length;
    deck.forEach(x => seen.add(x.key));
  }
  assert.equal(seen.size, w.length, `видно ${seen.size} з ${w.length}`);
  assert.equal([...seen].filter(k => Number(k.slice(1)) >= 12).length, 8,
    'невжиті речення не мають губитися');
});

test('кожна картка колоди несе і правильний порядок, і перемішаний', () => {
  const deck = buildDeck([W('I have been carrying this alone for months.', true)], 5, 3);
  const c = deck[0];
  assert.deepEqual(c.tokens, tokenize(c.example));
  assert.deepEqual([...c.mixed].sort(), [...c.tokens].sort());
  assert.ok(c.mixed.some((w, i) => w !== c.tokens[i]));
});

test('порожній словник дає порожню колоду, а не виняток', () => {
  assert.deepEqual(buildDeck([], 5, 0), []);
  assert.deepEqual(buildDeck(null, 5, 0), []);
});

test('у кожному маршруті знайдеться що складати', () => {
  // Якщо приклади до конструкцій стануть надто короткими або надто
  // довгими, гра мовчки спорожніє. Тест ловить це до людини.
  for (const r of ROUTES) {
    let n = 0;
    for (const day of builtDays(r.id)) {
      const L = getLesson(day, r.id);
      for (const t of (L.targets || [])) if (playable(t)) n++;
    }
    assert.ok(n >= 7, `${r.id}: придатних речень лише ${n} — гра буде порожня`);
  }
});

test('у грі немає нічого, що рахує очки', () => {
  const src = new URL('../src/lib/build-sentence.js', import.meta.url);
  const text = readFileSync(src, 'utf8');
  assert.ok(!/\bscore\b|\bpoints\b|\bбал\b|таймер|timer/i.test(text.replace(/\/\/.*$/gm, '')),
    'у логіці гри не має бути ні очок, ні таймера');
});
