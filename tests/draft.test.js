// A9 — незавершений урок і чесні цифри.
//
// Дві різні речі, і обидві про довіру. Перша: перезавантаження скидало
// урок на початок, і людина, яка вже записала відповідь, мусила робити
// все наново — саме тут люди й перестають повертатися. Друга: перший
// день показував вигадану кількість сказаних слів.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { toServer, SYNCED_FIELDS } from '../src/lib/sync-shape.js';
import { EVENTS } from '../src/lib/analytics.js';

const here = dirname(fileURLToPath(import.meta.url));
const code = (...p) => readFileSync(join(here, '..', ...p), 'utf8');

// ── Незавершений урок не їде на сервер ──────────────────────────────

test('A9: чернетка уроку НЕ потрапляє на сервер', () => {
  // У чернетці лежить транскрипт — тобто власні слова людини. Це
  // найчутливіше, що в нас є, і воно має лишатися на пристрої.
  const state = {
    activeRoute: 'fear-7', completedDays: [1], byRoute: {},
    draft: { day: 3, step: 11, transcript: { text: "I'm worried about my manager." } },
  };
  const sent = JSON.stringify(toServer(state));
  assert.ok(!sent.includes('draft'), 'поля draft на сервері бути не має');
  assert.ok(!sent.includes('worried about my manager'),
    'відповідь людини не сміє просочитися у знімок жодним шляхом');
  assert.ok(!SYNCED_FIELDS.includes('draft'),
    'якщо хтось додасть draft у список на відправку — цей тест нагадає');
});

// ── Коли чернетка придатна ──────────────────────────────────────────

import { usableDraft, draftOf, worthSaving, DRAFT_TTL_MS } from '../src/lib/draft.js';

test('A9: правила придатності чернетки', () => {
  const now = 1_000_000_000_000;
  const base = { activeRoute: 'fear-7', completedDays: [], draft: { day: 3, route: 'fear-7', savedAt: now } };
  assert.ok(usableDraft(base, now), 'свіжа чернетка свого маршруту — придатна');
  assert.equal(usableDraft({ ...base, completedDays: [3] }, now), null,
    'день уже пройдено — пропонувати «продовжити» не можна');
  assert.equal(usableDraft({ ...base, activeRoute: 'joy-7' }, now), null,
    'чернетка чужого маршруту не підходить');
  assert.equal(usableDraft(base, now + 40 * 3600_000), null,
    'стару чернетку не воскрешаємо — людина вже забула, про що говорила');
  assert.equal(usableDraft({ activeRoute: 'fear-7' }, now), null);
});

// ── Що саме робить застосунок ───────────────────────────────────────

test('A9: аудіо в чернетку не потрапляє ніколи', () => {
  const snap = draftOf({
    day: 3, step: 11, audioBlob: { fake: 'blob' },
    transcript: { text: 'I am worried.' },
  }, 'fear-7', 123);
  assert.equal(snap.audioBlob, undefined, 'аудіо не зберігається ніде й ніколи');
  assert.equal(snap.transcript.text, 'I am worried.', 'а текст потрібен, інакше сенсу немає');
  assert.equal(snap.route, 'fear-7');
  assert.equal(snap.savedAt, 123);
});

test('A9: порожній урок не зберігається', () => {
  assert.equal(worthSaving({ day: 3, step: 0 }), false, 'на першому кроці зберігати нічого');
  assert.equal(worthSaving({ day: 3, step: 4 }), true);
  assert.equal(worthSaving({ day: 3, step: 0, transcript: { text: 'x' } }), true);
  assert.equal(worthSaving(null), false);
});

test('A9: чернетка живе обмежений час', () => {
  assert.ok(DRAFT_TTL_MS > 24 * 3600_000, 'доби мало: людина могла почати ввечері');
  assert.ok(DRAFT_TTL_MS < 7 * 24 * 3600_000, 'тиждень забагато — вона вже забула, про що говорила');
});

test('A9: завершений день прибирає чернетку', () => {
  const app = code('src', 'app', 'app.js');
  const i = app.indexOf('function completeLesson');
  const block = app.slice(i, i + 300);
  assert.ok(block.includes('clearDraft()'),
    'інакше головний екран пропонував би продовжити вже пройдене');
});

test('A9: повернення до уроку видно у статистиці', () => {
  assert.ok(EVENTS.includes('lesson_resumed'),
    'без події неможливо дізнатися, чи функція комусь допомогла');
});

test('A9: на головному екрані видно незавершений день', () => {
  const route = code('src', 'screens', 'route-home.js');
  assert.ok(/draft && !finished/.test(route), 'картка має показуватися лише доречно');
  assert.ok(/Продовжити день/.test(route));
  assert.ok(/Почати цей день заново/.test(route),
    'вихід мусить бути — інакше людина застрягне в чужій чернетці');
});

// ── Чесні цифри першого дня ─────────────────────────────────────────

test('A9: лічильник слів рахує слова, а не «[object Object]»', () => {
  const items = [
    { id: 'a', text: "I'm scared." },
    { id: 'b', text: "I'm scared, but I'm doing it anyway." },
    { id: 'c', text: 'For God has not given us a spirit of fear.' },
  ];
  const broken = (items.join(' ').match(/[A-Za-z'’]+/g) || []).length;
  const right = (items.map(i => i.text).join(' ').match(/[A-Za-z'’]+/g) || []).length;
  assert.equal(broken, 6, 'саме так ламалося: по два «слова» на фразу');
  assert.equal(right, 19);

  const lesson = code('src', 'screens', 'lesson.js');
  assert.ok(/\.map\(i => i\.text\)\.join\(' '\)/.test(lesson),
    'у підрахунку має стояти .map(i => i.text), інакше рахується сміття');
});
