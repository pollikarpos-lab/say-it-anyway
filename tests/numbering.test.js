// Нумерація псалмів і віршів.
//
// Навіщо. Українські видання нумерують псалми двояко: за єврейським
// текстом (як англійські Біблії) і за грецьким, де номер на одиницю
// менший. Людина, яка відкриє свою Біблію і не знайде псалма, втрачає
// довіру до всього застосунку.
//
// Рішення: ніяких пояснень на екрані — просто обидва номери,
// «Псалом 42 (41):1, 3–4». Цей тест стежить, щоб формат був один і щоб
// другий номер був правильний, а не поставлений навмання.

import test from 'node:test';
import assert from 'node:assert/strict';
import { PASSAGES } from '../src/content/scripture.js';

/** «Псалом 139 (138):13–16» → { chapter: 139, alt: 138, verses: [13..16] } */
function parseRef(ref) {
  const i = ref.lastIndexOf(':');
  assert.ok(i > 0, `посилання без двокрапки: ${ref}`);
  const head = ref.slice(0, i).trim();
  const m = head.match(/(\d+)(?:\s*\((\d+)\))?$/);
  assert.ok(m, `не зрозумів розділ у «${ref}»`);
  const verses = [];
  for (const part of ref.slice(i + 1).split(',')) {
    const t = part.trim();
    const range = t.match(/^(\d+)\s*[–\-]\s*(\d+)$/);
    if (range) {
      for (let n = Number(range[1]); n <= Number(range[2]); n++) verses.push(n);
    } else {
      assert.match(t, /^\d+$/, `не зрозумів номер вірша «${t}» у «${ref}»`);
      verses.push(Number(t));
    }
  }
  return { chapter: Number(m[1]), alt: m[2] ? Number(m[2]) : null, verses };
}

const entries = Object.entries(PASSAGES);
const psalms = entries.filter(([, p]) => /Псал/i.test(p.refUk || ''));

test('посилання збігається з віршами, які показано на екрані', () => {
  for (const [id, p] of entries) {
    for (const [lang, ref] of [['uk', p.refUk], ['en', p.refEn]]) {
      const side = p[lang];
      if (!side || side.status !== 'verified') continue;
      const shown = side.verses.map((v) => v.n);
      const { verses } = parseRef(ref);
      assert.deepEqual(
        verses, shown,
        `${id}: посилання «${ref}» обіцяє вірші [${verses}], а показано [${shown}]`
      );
    }
  }
});

test('у посиланні тільки номери — жодних пояснень', () => {
  for (const [id, p] of entries) {
    for (const ref of [p.refUk, p.refEn]) {
      assert.ok(
        !/інших виданнях|англійськ|українськ|надписанн|нумерац/i.test(ref),
        `${id}: посилання має бути коротким, без пояснень: «${ref}»`
      );
      // дужка дозволена лише як другий номер розділу, одразу перед двокрапкою
      const extra = ref.slice(0, ref.lastIndexOf(':')).replace(/\s*\(\d+\)\s*$/, '');
      assert.ok(!/[()]/.test(extra), `${id}: зайві дужки в «${ref}»`);
    }
  }
});

test('усі псалми, які нумерують двояко, показують обидва номери', () => {
  // Грецька нумерація на одиницю менша для псалмів 10–113 і 117–146.
  // Поза цими межами номер однаковий, і другого числа бути не повинно.
  const twoNumbered = (n) => (n >= 10 && n <= 113) || (n >= 117 && n <= 146);
  assert.ok(psalms.length >= 13, 'очікував щонайменше 13 псалмів');
  for (const [id, p] of psalms) {
    const { chapter, alt } = parseRef(p.refUk);
    if (twoNumbered(chapter)) {
      assert.equal(
        alt, chapter - 1,
        `${id}: «${p.refUk}» — Псалом ${chapter} в інших виданнях має номер ${chapter - 1}`
      );
    } else {
      assert.equal(alt, null, `${id}: «${p.refUk}» — у Псалма ${chapter} номер однаковий всюди`);
    }
  }
});

test('англійське посилання завжди з одним номером', () => {
  for (const [id, p] of psalms) {
    const en = parseRef(p.refEn);
    assert.equal(en.alt, null, `${id}: в англійському посиланні другий номер зайвий: «${p.refEn}»`);
    const uk = parseRef(p.refUk);
    assert.equal(
      uk.chapter, en.chapter,
      `${id}: основний номер псалма має збігатися з англійським — «${p.refUk}» проти «${p.refEn}»`
    );
  }
});

test('пояснень нумерації в даних більше немає', () => {
  for (const [id, p] of entries) {
    assert.equal(p.numbering, undefined, `${id}: поле numbering прибрано зі застосунку`);
  }
});
