// A3 — приватність: те, що написано на екрані, має збігатися з тим, що
// відбувається насправді.
//
// Факти звірені з документацією OpenAI 15.11.2026
// (developers.openai.com/api/docs/guides/your-data):
//  — /v1/audio/transcriptions: журналів зловживань «None», стану «None»;
//  — Responses API без store: 30 днів збереження стану;
//  — журнали для контролю зловживань: до 30 днів, вимкнути не можна;
//  — дані з API за замовчуванням не йдуть на навчання моделей.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { buildRequestBody } from '../worker/prompt.js';

const here = dirname(fileURLToPath(import.meta.url));
const code = (...p) => readFileSync(join(here, '..', ...p), 'utf8');
const noComments = (s) => s.split('\n').filter(l => !l.trim().startsWith('//')).join('\n');

test('A3: просимо OpenAI не зберігати відповідь — в обох інтерфейсах', () => {
  const resp = buildRequestBody({ path: '/responses', model: 'm', messages: [] });
  assert.equal(resp.store, false, 'без цього відповідь лежала б у них 30 днів');
  const chat = buildRequestBody({ path: '/chat/completions', model: 'm', messages: [] });
  assert.equal(chat.store, false, 'другий інтерфейс теж доступний і теж має бути закритий');
});

test('A3: екран приватності називає OpenAI поіменно', () => {
  const s = noComments(code('src', 'screens', 'settings.js'));
  assert.ok(s.includes('OpenAI'), 'людина має знати, куди йде її голос, до того як натисне запис');
});

test('A3: екран приватності не обіцяє, що дані не зберігаються ніде', () => {
  const s = noComments(code('src', 'screens', 'settings.js'));
  assert.ok(/до 30 днів/.test(s), 'строк зберігання журналів має бути названий');
  assert.ok(/вимкнути це ми не можемо|не можемо/.test(s),
    'треба чесно сказати, що на журнали ми не впливаємо');
  assert.ok(!/ніде не зберігаються|нульове зберігання|zero retention/i.test(s),
    'такої обіцянки давати не можна');
});

test('A3: сказано окремо, що голос і текст зберігаються по-різному', () => {
  const s = noComments(code('src', 'screens', 'settings.js'));
  assert.ok(/не лишає ні журналів, ні збереженого стану/.test(s), 'про розпізнавання голосу');
  assert.ok(/не зберігати/.test(s), 'про позначку для тексту');
});

test('A3: обіцянка датована — політика провайдера може змінитися', () => {
  const s = noComments(code('src', 'screens', 'settings.js'));
  assert.ok(/15\.11\.2026/.test(s),
    'без дати неможливо зрозуміти, чи звірка ще чинна');
});

test('A3: екран каже правду про те, де тепер живе прогрес', () => {
  // Прогрес переїхав на сервер, і екран мусив змінитися разом із ним.
  const s = noComments(code('src', 'screens', 'settings.js'));
  assert.ok(/Прогрес на сервері/.test(s));
  assert.ok(/без твоїх фраз/.test(s),
    'і треба сказати, що саме туди НЕ їде');
});

test('A3: ключі не потрапляють у код клієнта', () => {
  for (const f of [['src', 'providers', 'http.js'], ['src', 'app', 'app.js'], ['config.js']]) {
    assert.ok(!/sk-[A-Za-z0-9]{10}/.test(code(...f)), 'ключ у коді клієнта: ' + f.join('/'));
  }
});
