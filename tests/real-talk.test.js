// День 6: чи сказала людина це живій людині.
//
// Найсміливіший крок маршруту виходить за межі застосунку, і досі ми не
// знали, чи він узагалі відбувається. Тут закріплено три речі:
//   1) у кожного дня 6 є план розмови — кому, яку фразу, що робити,
//      якщо не зрозуміють (крім теми про прощення, де свідомо сказано
//      нічого сьогодні не надсилати);
//   2) питання ставиться один раз і не повертається;
//   3) жодна з трьох відповідей не є програшем, і текст відповіді
//      людини в аналітику не потрапляє навіть теоретично.

import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTES } from '../src/content/routes.js';
import { getLesson } from '../src/content/lessons.js';
import { ANSWERS, LABEL, REPLY, EVENT, shouldAsk, recordAnswer, answerFor, summary }
  from '../src/lib/real-talk.js';
import { EVENTS, ALLOWED_PROPS } from '../src/lib/analytics.js';

const st = (over = {}) => ({ activeRoute: 'fear-7', completedDays: [1, 2, 3, 4, 5, 6], ...over });

test('у кожного дня 6 є план розмови: кому, яка фраза, що як не зрозуміють', () => {
  for (const r of ROUTES) {
    const L = getLesson(6, r.id);
    if (!L) continue;
    if (r.id === 'forgive-7') {
      // Тут план навмисне відсутній: урок прямо каже нічого сьогодні не
      // надсилати. Якщо колись з'явиться — це має бути рішення, а не
      // випадковість, тому тест його ловить.
      assert.equal(L.realTalk, undefined, 'у темі про прощення плану бути не повинно');
      continue;
    }
    const rt = L.realTalk;
    assert.ok(rt, `${r.id}: немає плану розмови`);
    assert.ok(rt.who.length >= 3, `${r.id}: мало варіантів, кому сказати`);
    for (const w of rt.who) assert.ok(w.length > 8, `${r.id}: «${w}» — надто коротко`);
    assert.ok(rt.line && rt.lineUk, `${r.id}: немає фрази з перекладом`);
    assert.ok(rt.rescue && rt.rescueUk, `${r.id}: немає фрази на випадок «не зрозумів»`);
  }
});

test('фраза для розмови — це справді конструкція цього дня, а не нова', () => {
  for (const r of ROUTES) {
    const L = getLesson(6, r.id);
    if (!L || !L.realTalk) continue;
    const ens = L.targets.map(t => t.en);
    assert.ok(
      ens.includes(L.realTalk.line),
      `${r.id}: «${L.realTalk.line}» немає серед конструкцій дня: ${ens.join(' | ')}`
    );
  }
});

test('питаємо тільки після шостого дня', () => {
  const L = getLesson(6, 'fear-7');
  assert.equal(shouldAsk(st({ completedDays: [1, 2, 3] }), L), false);
  assert.equal(shouldAsk(st(), L), true);
});

test('де плану немає — не питаємо', () => {
  const L = getLesson(6, 'forgive-7');
  assert.equal(shouldAsk(st({ activeRoute: 'forgive-7' }), L), false);
});

test('питання не повертається після відповіді', () => {
  const L = getLesson(6, 'fear-7');
  let s = st();
  for (const a of ANSWERS) {
    const after = recordAnswer(s, a);
    assert.equal(answerFor(after, 'fear-7'), a);
    assert.equal(shouldAsk(after, L), false, `після «${a}» питання має зникнути`);
  }
});

test('відповідь у кожному маршруті своя', () => {
  const s1 = recordAnswer(st(), 'yes');
  const s2 = recordAnswer({ ...s1, activeRoute: 'alone-7' }, 'no');
  assert.equal(answerFor(s2, 'fear-7'), 'yes');
  assert.equal(answerFor(s2, 'alone-7'), 'no');
  assert.deepEqual(summary(s2), { yes: 1, partly: 0, no: 1, total: 2 });
});

test('сміттєва відповідь нічого не змінює', () => {
  const s = st();
  assert.equal(recordAnswer(s, 'щось'), s);
  assert.equal(answerFor(recordAnswer(s, ''), 'fear-7'), null);
});

test('жодна відповідь не звучить як програш', () => {
  for (const a of ANSWERS) {
    assert.ok(LABEL[a] && REPLY[a], `немає тексту для «${a}»`);
    assert.ok(
      !/погано|невдач|провал|шкода|на жаль|мусиш|треба було/i.test(REPLY[a]),
      `відповідь на «${a}» докоряє: ${REPLY[a]}`
    );
  }
  assert.match(REPLY.no, /нічого страшного|коли будеш готов/i,
    'відмова має звучати як дозвіл, а не як поразка');
});

test('відповідь їде в аналітику назвою події, а не текстом', () => {
  assert.ok(EVENTS.includes('real_talk_asked'));
  for (const a of ANSWERS) {
    assert.ok(EVENTS.includes(EVENT[a]), `немає події для «${a}»`);
  }
  // Поле зі словом «answer» відкрило б двері вільному тексту: саме це
  // перевіряє tests/worker.test.js. Тому його тут бути не повинно.
  assert.equal(ALLOWED_PROPS.has('answer'), false,
    'відповідь кодується назвою події, а не рядковим полем');
});
