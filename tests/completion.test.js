// A8 — застосунок не хвалить за те, чого не було.
//
// Аудит 12.11.2026: людина, яка пропустила ВСІ фрази першого дня, усе
// одно бачила «Ти сказав це вголос». Це та сама заборона, через яку з
// продукту прибрані дроби, бали й зарахування несказаних конструкцій:
// похвала за несказане знецінює всі інші слова на тому ж екрані.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { completionWording } from '../src/screens/lesson.js';

const here = dirname(fileURLToPath(import.meta.url));
const code = (...p) => readFileSync(join(here, '..', ...p), 'utf8');

test('A8: пропустив усі фрази — ніякого «сказав уголос»', () => {
  const w = completionWording({ shadowing: true, saidCount: 0 });
  assert.equal(w.kind, 'read');
  assert.ok(!/сказав|вимовив \d/.test(w.summary), 'мовлення не сталося — хвалити нема за що');
  assert.ok(/пропустив усі/.test(w.summary), 'треба назвати як є');
  assert.ok(/не провина/.test(w.summary), 'але соромити не можна — це теж правило продукту');
});

test('A8: вимовив хоч одну — це вже мовлення', () => {
  const w = completionWording({ shadowing: true, saidCount: 1, encouragement: 'Далі буде легше.' });
  assert.equal(w.kind, 'shadowed');
  assert.ok(/1 фразу/.test(w.summary));
});

test('A8: текстовий шлях не видається за сказане вголос', () => {
  const w = completionWording({ shadowing: false, textMode: true });
  assert.equal(w.kind, 'wrote');
  assert.ok(/текстом/.test(w.summary));
  assert.ok(!/говорив|сказав це/.test(w.summary), 'вголос нічого не звучало');
  assert.ok(/повноцінний шлях/.test(w.summary), 'і це не привід соромити');
});

test('A8: голосом — як було', () => {
  const w = completionWording({ shadowing: false, textMode: false, secs: 42 });
  assert.equal(w.kind, 'spoke');
  assert.ok(/42 секунди/.test(w.summary));
});

test('A8: чотири випадки дають чотири різні відповіді', () => {
  const kinds = [
    completionWording({ shadowing: true, saidCount: 0 }).kind,
    completionWording({ shadowing: true, saidCount: 3 }).kind,
    completionWording({ shadowing: false, textMode: true }).kind,
    completionWording({ shadowing: false, textMode: false, secs: 10 }).kind,
  ];
  assert.equal(new Set(kinds).size, 4, 'різні речі не можна називати однаково');
});

// ── Екран прогресу описує те, що відбувається ───────────────────────

test('A8: екран прогресу більше не стверджує, що AI немає', () => {
  const s = code('src', 'screens', 'settings.js')
    .split('\n').filter(l => !l.trim().startsWith('//')).join('\n');
  // Раніше тут стояв незмінний текст «справжнього AI ще немає» — і він
  // лишався на екрані навіть тоді, коли AI вже працював.
  assert.ok(/providerMode === 'http'/.test(s),
    'текст має залежати від того, що працює насправді');
  assert.ok(/моделі OpenAI/.test(s), 'у бойовому режимі треба сказати, хто перевіряє');
  assert.ok(/демо-режим/.test(s), 'а в демо — що це демо');
});

test('A8: застосунок передає екрану прогресу справжній режим', () => {
  const app = code('src', 'app', 'app.js');
  assert.ok(/ProgressScreen\(\{ state, providerMode: providers\.mode/.test(app),
    'без цього екран знову почне вигадувати');
});
