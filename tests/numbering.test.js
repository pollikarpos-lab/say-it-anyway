// Нумерація віршів: посилання має збігатися з тим, що показано на екрані,
// а різницю між українською і англійською Біблією треба назвати вголос.
//
// Навіщо. В українських виданнях Огієнка псалми нумерують по-різному
// (масоретська і септуагінтна нумерація), а надписання псалма в
// єврейському тексті рахується за вірш 1 — тому той самий рядок в
// українській Біблії може бути 6:7, а в англійській 6:6.
//
// Людина, яка відкриє свою Біблію і не знайде рядка, втрачає довіру до
// всього застосунку. Пастор помітить це першим.

import test from 'node:test';
import assert from 'node:assert/strict';
import { PASSAGES } from '../src/content/scripture.js';

/** «Псалом 139:13–16» → { chapter: 139, verses: [13,14,15,16] } */
function parseRef(ref) {
  const i = ref.lastIndexOf(':');
  assert.ok(i > 0, `посилання без двокрапки: ${ref}`);
  const head = ref.slice(0, i);
  const chapter = Number(head.match(/(\d+)\s*$/)?.[1]);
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
  return { chapter, verses };
}

const entries = Object.entries(PASSAGES);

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

test('у посиланні немає двох нумерацій одразу', () => {
  // Раніше те саме пояснювалося трьома різними способами:
  // «Псалом 26 (27):1, 3», «Псалом 130:5 (в інших виданнях 129:5)» тощо.
  // Тепер посилання коротке, а різниця живе в окремому полі numbering.
  for (const [id, p] of entries) {
    for (const ref of [p.refUk, p.refEn]) {
      assert.ok(!/\(/.test(ref), `${id}: у посиланні «${ref}» лишилася дужка`);
      assert.ok(
        !/інших виданнях|англійських/i.test(ref),
        `${id}: пояснення нумерації має бути в полі numbering, а не в посиланні «${ref}»`
      );
    }
  }
});

test('різну нумерацію пояснено людською мовою', () => {
  for (const [id, p] of entries) {
    if (!p.uk?.verses || !p.en?.verses) continue;
    const uk = parseRef(p.refUk), en = parseRef(p.refEn);
    const differs =
      uk.chapter !== en.chapter ||
      uk.verses.join(',') !== en.verses.join(',');
    if (!differs) continue;
    assert.ok(
      p.numbering,
      `${id}: «${p.refUk}» і «${p.refEn}» нумеруються по-різному, але пояснення немає`
    );
    assert.match(
      p.numbering,
      /англійськ/i,
      `${id}: пояснення має сказати, який номер стоїть в англійській Біблії`
    );
  }
});

test('пояснення нумерації — ціле речення, а не уривок', () => {
  for (const [id, p] of entries) {
    if (!p.numbering) continue;
    assert.ok(p.numbering.length > 25, `${id}: пояснення надто коротке`);
    assert.match(p.numbering, /\.$/, `${id}: пояснення має закінчуватися крапкою`);
    assert.ok(
      !/bible\.com|wordproject|only\.bible|масоретськ|септуагінт/i.test(p.numbering),
      `${id}: у поясненні для людини не має бути назв джерел і термінів — це для verifiedNote`
    );
  }
});

test('усі псалми мають або однакову нумерацію, або пояснення', () => {
  const psalms = entries.filter(([, p]) => /Псал/i.test(p.refUk || ''));
  assert.ok(psalms.length >= 13, 'очікував щонайменше 13 псалмів');
  for (const [id, p] of psalms) {
    const uk = parseRef(p.refUk), en = parseRef(p.refEn);
    const same = uk.chapter === en.chapter && uk.verses.join(',') === en.verses.join(',');
    assert.ok(
      same || p.numbering,
      `${id}: нумерація розходиться і не пояснена`
    );
  }
});
