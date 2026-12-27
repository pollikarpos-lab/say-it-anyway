// Застосунок не має казати того, чого не робить.
//
// Чесність — єдина наша відмінність, яку конкурент не скопіює за
// місяць. Тому кожен випадок, коли екран обіцяв одне, а код робив
// інше, закріплений тут окремою перевіркою.
//
// Усі п'ять знахідок нижче були справжніми на 27.12.2026 і знайдені
// зовнішнім аудитом (Codex) та відтворені на репозиторії.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PATHS } from '../src/lib/sync.js';
import { SYNCED_FIELDS, NEVER_SYNCED } from '../src/lib/sync-shape.js';
import { ALLOWED_PROPS } from '../src/lib/analytics.js';
import { ROUTES } from '../src/content/routes.js';
import { getLesson, builtDays } from '../src/content/lessons.js';

const read = (rel) => readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
/** Те саме без коментарів: пояснення в коді не є тим, що бачить людина. */
const code = (rel) => read(rel).replace(/\/\/.*$/gm, '');

// ── 1. Адреса, якою клієнт стукає, має існувати на сервері ──────────
//
// Було: config.js дає «/api», sync.js додавав «/api/progress/get» —
// разом «/api/api/progress/get». Воркер такої адреси не знає, тож
// КОЖЕН запит прогресу мовчки повертав 404, а екран «Код відновлення»
// обіцяв людині те, чого на сервері не було.
//
// Попередній тест перевіряв функції воркера напряму і тому був
// зелений. Цей перевіряє саме адресу.

test('адреса синхронізації збігається з маршрутом воркера', () => {
  const cfg = read('config.js');
  const base = (cfg.match(/apiBaseUrl:\s*'([^']*)'/) || [])[1];
  assert.ok(base !== undefined, 'не знайшов apiBaseUrl у config.js');

  const worker = read('worker/index.js');
  const routes = new Set(
    [...worker.matchAll(/url\.pathname === '([^']+)'/g)].map(m => m[1])
  );
  assert.ok(routes.size > 3, 'не знайшов маршрутів воркера');

  for (const [name, path] of Object.entries(PATHS)) {
    const full = base + path;
    assert.ok(
      routes.has(full),
      `клієнт стукає на «${full}» (${name}), а воркер такої адреси не має. ` +
      `Є: ${[...routes].filter(r => r.includes('progress')).join(', ')}`
    );
  }
});

// ── 2. Позначка віри не покидає пристрій ────────────────────────────

test('режим «християнин / відкритий» не їде ні на сервер, ні в аналітику', () => {
  assert.ok(!SYNCED_FIELDS.includes('mode'),
    'mode — це позначка віри; синхронізувати її заради тону після очищення браузера не варто');
  assert.ok(NEVER_SYNCED.includes('mode'),
    'рішення має бути записане явно, а не випадково');
  assert.equal(ALLOWED_PROPS.has('mode'), false,
    'випадковий номер пристрою не робить переконання анонімними');
});

// ── 3. «У демо події лишаються в браузері» має бути правдою ─────────

test('умова надсилання подій така сама, як умова платного режиму', () => {
  const analytics = code('src/lib/analytics.js');
  const providers = code('src/providers/index.js');
  assert.match(analytics, /liveMode\(\)/,
    'аналітика має питати той самий модуль, що й провайдери');
  assert.match(providers, /liveMode\(\)/,
    'провайдери мають питати той самий модуль, що й аналітика');
  assert.ok(
    !/providerMode === 'http'/.test(analytics),
    'аналітика більше не має вирішувати це самостійно: без перепустки людина в демо'
  );
  const live = code('src/lib/live-mode.js');
  assert.match(live, /hasPass\(\)/, 'перепустка — частина умови');
});

// ── 4. Жоден урок не обіцяє того, чого застосунок не вміє ───────────
//
// День 7 казав «послухай свій запис із дня 3», а в сховищі лежать
// тільки тривалість і дата: сам запис видаляється після розпізнавання.

test('жоден урок не обіцяє прослухати давній запис', () => {
  const bad = [];
  for (const r of ROUTES) {
    for (const day of builtDays(r.id)) {
      const L = getLesson(day, r.id);
      const blob = JSON.stringify(L);
      if (/послухай свій запис|прослухай свій запис|послухати свій запис/i.test(blob)) {
        bad.push(`${r.id} день ${day}`);
      }
    }
  }
  assert.deepEqual(bad, [],
    'аудіо старих днів не зберігається — поки не зберігатиметься, обіцяти його не можна');
});

// ── 5. «Твої слова» не видають виправлене за дослівне ───────────────

test('екран «Твої слова» не стверджує, що фрази не виправлені', () => {
  const words = code('src/screens/words.js');
  assert.ok(
    !/не виправляємо/.test(words),
    'на збереження пропонується саме природніший варіант, тож казати «не виправляємо» не можна'
  );
  assert.match(words, /Формулювання — природніший варіант/,
    'має бути сказано, що думка твоя, а формулювання підправлене');
});

test('кнопка збереження не називає чуже формулювання «моєю фразою»', () => {
  const lesson = code('src/screens/lesson.js');
  assert.ok(!/Зберегти мою фразу/.test(lesson),
    'фраза береться з природнішої версії, а не з дослівних слів людини');
});
