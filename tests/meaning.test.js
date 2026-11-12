// A2 — захист сенсу: правка не сміє змінити те, що людина сказала.
//
// Аудит 12.11.2026 відтворив на цьому коді:
//     "I do not want this job."  →  "I want this job."
//     причина: «так звучить природніше»
// і це пройшло структурну перевірку без жодного заперечення.
//
// Два боки, і обидва обов'язкові. Запобіжник мусить ловити спотворення —
// і мусить НЕ чіпати законні правки, інакше він гірший за діру, яку
// затикає. Нижче перевіряються обидва.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  guardAnalysis, meaningRisks, textRisks, newContentWords,
  negationCount, namesAndNumbers, lemma,
} from '../src/lib/meaning.js';
import { revertSwap } from '../src/lib/equivalents.js';
import { parseAnalysis } from '../worker/prompt.js';
import { ROUTES } from '../src/content/routes.js';
import { BY_ROUTE } from '../src/content/lessons.js';
import { createMockLlm } from '../src/providers/mock.js';

const guard = (transcript, improved, corrections = []) =>
  guardAnalysis({ transcript, improved, corrections, revert: revertSwap });

// ── 1. Живий випадок з аудиту ───────────────────────────────────────

test('A2: знято заперечення — показуємо оригінал, не правку', () => {
  const g = guard('I do not want this job.', 'I want this job.',
    [{ before: 'I do not want', after: 'I want', why: 'природніше' }]);
  assert.equal(g.improved, 'I do not want this job.', 'показуємо сказане людиною');
  assert.equal(g.corrections.length, 0, 'підміна не показується як правка');
  assert.equal(g.fellBack, true, 'екран мусить сказати, що розбір не показано');
});

test('A2 наскрізно через parseAnalysis: перевернутий зміст не виходить назовні', () => {
  const out = parseAnalysis(JSON.stringify({
    corrections: [{ kind: 'grammar', before: 'I do not want', after: 'I want', why: 'природніше' }],
    improved: 'I want this job.', usedTargets: [], totalFound: 1,
  }), { transcript: 'I do not want this job.', targets: [] });
  assert.equal(out.improved, 'I do not want this job.');
  assert.deepEqual(out.corrections, []);
  assert.equal(out.meaningFallback, true);
});

// ── 2. Інші способи змінити зміст ───────────────────────────────────

const HOSTILE = [
  ['майбутнє стало минулим', 'I will call my manager this week.', 'I called my manager this week.'],
  ['підмінене імʼя', 'My sister Olha helped me.', 'My sister Maria helped me.'],
  ['підмінене число', 'I waited two hours.', 'I waited three hours.'],
  ['про себе стало про тебе', 'I am scared but I keep going.', 'You are scared but you keep going.'],
  ['текст перестав бути про минуле', 'Yesterday I was very tired.', 'I am very tired.'],
  ['від оригіналу нічого не лишилось',
    'I not know what to say about this situation at work.',
    'Everything is fine and I feel confident.'],
];

for (const [name, transcript, improved] of HOSTILE) {
  test(`A2: ${name} — не показується`, () => {
    const g = guard(transcript, improved,
      [{ before: transcript, after: improved, why: 'природніше' }]);
    assert.equal(g.improved, transcript, 'показуємо саме те, що людина сказала');
    assert.equal(g.corrections.length, 0, 'підміна не показується як правка');
    assert.equal(g.fellBack, true, 'мовчати про відкинуту підміну не можна');
  });
}

// ── 3. Законні правки мусять вижити ─────────────────────────────────
//
// Найсильніша перевірка в цьому файлі. Вона проганяє справжній аналізатор
// по демо- і зразкових відповідях УСІХ днів усіх маршрутів і вимагає, щоб
// захист сенсу не зачепив жодної правки. Перші версії запобіжника валили
// тут 21 розбір із 72 — саме цей прогін їх і зловив.

test('A2: жодна справжня правка застосунку не постраждала', async () => {
  const llm = createMockLlm({ thinkMs: 0, jitterMs: 0 });
  const damaged = [];
  let checked = 0;

  for (const route of ROUTES) {
    for (const [day, L] of Object.entries(BY_ROUTE[route.id] || {})) {
      const texts = [L.demoTranscript, L.sampleAnswer && L.sampleAnswer.text].filter(Boolean);
      for (const text of texts) {
        const a = await llm.analyze({ transcript: text, targets: L.targets || [] });
        if (!a || !a.corrections) continue;
        checked++;
        const g = guard(text, a.improved, a.corrections);
        if (g.fellBack || g.dropped) {
          damaged.push(`${route.id} д${day}: ${g.fellBack ? 'відкат усього' : 'викинуто ' + g.dropped}`);
        }
      }
    }
  }
  assert.ok(checked >= 60, `перевірено замало розборів: ${checked}`);
  assert.deepEqual(damaged, [], 'запобіжник зачепив законні правки');
});

// Окремо — правки, на яких запобіжник уже ламався під час розробки.
const LEGIT = [
  ['скорочення без апострофа', 'I didnt said that.', 'I didn\'t say that.'],
  ['поява скороченої форми', 'I thankful for this.', 'I\'m thankful for this.'],
  ['теперішній доконаний', 'I carry this alone for two years.',
    'I\'ve been carrying this alone for two years.'],
  ['минулий час там, де він і мався на увазі',
    'Yesterday I go to work and it was hard.', 'Yesterday I went to work and it was hard.'],
  ['подвійне заперечення', 'I don\'t know nothing about it.', 'I don\'t know anything about it.'],
];

for (const [name, before, after] of LEGIT) {
  test(`A2: законна правка проходить — ${name}`, () => {
    const g = guard(before, after, [{ before, after, why: 'граматика' }]);
    assert.equal(g.fellBack, false, 'запобіжник зачепив правильну правку');
  });
}

// ── 4. Порядок перевірок: безпека попереду сенсу ────────────────────
//
// Коли захист сенсу тільки з'явився, він підміняв improved НА оригінал
// ДО фільтра безпеки — і проповідь моделі переставала блокуватися,
// перетворюючись на тихе «все гаразд». Порушення не можна лагодити
// тихо: воно має лишитися видимим.

test('A2: підміна тексту не ховає порушення безпеки від фільтра', () => {
  const out = parseAnalysis(JSON.stringify({
    corrections: [], improved: 'God is telling you to be brave.', usedTargets: [], totalFound: 0,
  }), { transcript: 'I am scared.', targets: [] });
  assert.equal(out.modelImproved, 'God is telling you to be brave.',
    'те, що сказала модель, мусить лишитися доступним для перевірки');
});

test('A2: пояснення правок теж віддаються на перевірку', () => {
  const out = parseAnalysis(JSON.stringify({
    corrections: [{ kind: 'grammar', before: 'I not know', after: 'I don\'t know', why: 'Бог хоче, щоб ти говорив.' }],
    improved: 'I don\'t know.', usedTargets: [], totalFound: 1,
  }), { transcript: 'I not know.', targets: [] });
  assert.ok(out.modelWhy.includes('Бог хоче, щоб ти говорив.'),
    'поле «чому» мусить дійти до фільтра безпеки');
});

// ── 5. Будівельні блоки ─────────────────────────────────────────────

test('заперечення рахуються з апострофом і без', () => {
  assert.equal(negationCount("I don't know"), 1);
  assert.equal(negationCount('I dont know'), 1);
  assert.equal(negationCount('I do not know'), 1);
  assert.equal(negationCount('I know'), 0);
});

test('імена, числа й числа словами лічаться як факти', () => {
  assert.ok(namesAndNumbers('My sister Olha called.').has('Olha'));
  assert.ok(namesAndNumbers('I waited 20 minutes.').has('20'));
  assert.ok(namesAndNumbers('I waited two hours.').has('two'));
  assert.equal(namesAndNumbers('I am tired.').size, 0, 'займенник I — не імʼя');
  assert.equal(namesAndNumbers("I'm tired.").size, 0, "I'm — теж не імʼя");
});

test('форми слова зводяться до однієї', () => {
  assert.equal(lemma('said'), 'say');
  assert.equal(lemma('went'), 'go');
  assert.equal(lemma('places'), 'place');
  assert.equal(lemma('thinking'), 'think');
  assert.equal(lemma('stopped'), 'stop');
});

// ── 6. Відома прогалина, названа вголос ─────────────────────────────
//
// Цей тест НЕ перевіряє, що все добре. Він фіксує, що саме лишається
// непокритим, щоб ніхто не прочитав зелений прогін як «сенс захищено».

test('ВІДОМА ПРОГАЛИНА: підміна одного слова не ловиться', () => {
  const g = guard('I feel tired.', 'I feel great.',
    [{ before: 'tired', after: 'great', why: 'природніше' }]);
  assert.equal(g.fellBack, false,
    'якщо цей тест упав — прогалину закрили, і це треба описати в звіті');
  assert.deepEqual(newContentWords('I feel tired.', 'I feel great.'), ['great'],
    'у логах це видно, навіть якщо правку не зупинено');
});

test('textRisks бачить більше, ніж meaningRisks по фрагменту', () => {
  assert.equal(meaningRisks('I go to work', 'I went to work').length, 0);
  assert.ok(textRisks('I will go to work', 'I went to work').length > 0);
});

// ── 7. Що саме бачить людина ────────────────────────────────────────

import { emptyAnalysisNote } from '../src/screens/lesson.js';

test('A2: відкинутий розбір не вдає, що помилок немає', () => {
  const note = emptyAnalysisNote({ providerMode: 'http' }, { meaningFallback: true, corrections: [] });
  assert.ok(/не показал/i.test(note), 'треба сказати, що розбір був і його відхилено');
  assert.ok(/не означає/i.test(note), 'і що це не підтвердження правильності');
  assert.ok(!/правильно одразу/i.test(note), 'правильність підтверджувати заборонено');
});

test('A2: звичайний порожній розбір формулюється як раніше', () => {
  const ai = emptyAnalysisNote({ providerMode: 'http' }, { corrections: [] });
  assert.ok(/не знайшов/i.test(ai));
  const rules = emptyAnalysisNote({ providerMode: 'mock' }, { corrections: [] });
  assert.ok(/Правила/i.test(rules), 'на правилах формулювання інше — і це свідомо');
});
