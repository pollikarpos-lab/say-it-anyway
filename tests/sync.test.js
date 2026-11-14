// Прогрес на сервері: що їде, що лишається, і як зливається.
//
// Головне, що тут закріплено, — не механіка, а обіцянка. У застосунку
// сказано, що відповіді людини зберігаються лише за окремою згодою.
// Збережені фрази — це і є відповіді. Відправити їх «заодно з прогресом»
// означало б тихо порушити те, що написано на екрані приватності.

import test from 'node:test';
import assert from 'node:assert/strict';
import { toServer, mergeFromServer, SYNCED_FIELDS, NEVER_SYNCED } from '../src/lib/sync-shape.js';
import { saveProgress, loadProgress, deleteProgress, MAX_PROGRESS_BYTES } from '../worker/progress.js';

const STATE = {
  name: 'Олег', region: 'Каліфорнія', reminder: '08:00',
  onboarded: true, mode: 'christian', comfort: 'low',
  activeRoute: 'fear-7', activeDay: 4, completedDays: [1, 2, 3],
  lessons: { 3: { completed: true, speechMs: 42000 } },
  speechRate: 0.6, createdAt: '2026-11-01T00:00:00.000Z',
  savedPhrases: [{ id: 'p1', text: "I'm worried about my work.", day: 3 }],
  recordings: { 3: { id: 'r1' } },
  consent: { voice: true, at: 123 },
  byRoute: {
    'fear-7': {
      activeDay: 4, completedDays: [1, 2, 3], lessons: {},
      savedPhrases: [{ id: 'p1', text: "I'm worried about my work.", day: 3 }],
    },
  },
};

// ── Що НЕ їде на сервер ─────────────────────────────────────────────

test('A-прогрес: власні речення людини не їдуть на сервер за замовчуванням', () => {
  const sent = toServer(STATE);
  const text = JSON.stringify(sent);
  assert.equal(sent.savedPhrases, undefined);
  assert.equal(sent.byRoute['fear-7'].savedPhrases, undefined,
    'усередині маршруту фрази така сама чутлива річ');
  assert.ok(!text.includes("I'm worried about my work"),
    'речення людини не має опинитися у знімку в жодному вигляді');
});

test('A-прогрес: імʼя, край і нагадування теж лишаються на пристрої', () => {
  const text = JSON.stringify(toServer(STATE));
  for (const field of NEVER_SYNCED) {
    assert.ok(!(field in JSON.parse(text)), `${field} не має їхати на сервер`);
  }
  assert.ok(!text.includes('Олег'));
  assert.ok(!text.includes('Каліфорнія'));
});

test('A-прогрес: сам прогрес їде', () => {
  const sent = toServer(STATE);
  assert.equal(sent.activeRoute, 'fear-7');
  assert.deepEqual(sent.completedDays, [1, 2, 3]);
  assert.equal(sent.speechRate, 0.6);
  assert.ok(sent.byRoute['fear-7']);
  assert.deepEqual(sent.byRoute['fear-7'].completedDays, [1, 2, 3]);
});

test('A-прогрес: фрази їдуть ЛИШЕ за окремою згодою', () => {
  const sent = toServer(STATE, true);
  assert.equal(sent.savedPhrases.length, 1);
  assert.equal(sent.byRoute['fear-7'].savedPhrases.length, 1);
});

test('A-прогрес: список полів, що їдуть, не містить нічого несподіваного', () => {
  // Якщо хтось додасть у стан нове чутливе поле й випадково внесе його
  // в SYNCED_FIELDS, цей тест нагадає подивитися уважно.
  for (const f of NEVER_SYNCED) {
    assert.ok(!SYNCED_FIELDS.includes(f), `${f} опинилося у списку на відправку`);
  }
});

// ── Злиття ──────────────────────────────────────────────────────────

test('A-прогрес: пройдений день лишається пройденим', () => {
  // Людина закінчила день 3 на телефоні, потім відкрила планшет, де
  // його немає. День не має зникнути.
  const local = { completedDays: [1, 2], activeDay: 3, byRoute: {} };
  const remote = { completedDays: [1, 2, 3], activeDay: 4, byRoute: {} };
  const m = mergeFromServer(local, remote, { remoteNewer: true });
  assert.deepEqual(m.completedDays, [1, 2, 3]);
  assert.equal(m.activeDay, 4, 'беремо дальший день, а не свіжіший запис');
});

test('A-прогрес: прогрес із сервера не затирає місцевий', () => {
  const local = { completedDays: [1, 2, 3, 4], activeDay: 5, byRoute: {} };
  const remote = { completedDays: [1, 2], activeDay: 3, byRoute: {} };
  const m = mergeFromServer(local, remote, { remoteNewer: true });
  assert.deepEqual(m.completedDays, [1, 2, 3, 4], 'відкат прогресу неприйнятний');
  assert.equal(m.activeDay, 5);
});

test('A-прогрес: дні зливаються по кожному маршруту окремо', () => {
  const local = { byRoute: { 'fear-7': { completedDays: [1, 2], activeDay: 3 } } };
  const remote = { byRoute: {
    'fear-7': { completedDays: [3], activeDay: 4 },
    'joy-7': { completedDays: [1], activeDay: 2 },
  } };
  const m = mergeFromServer(local, remote, { remoteNewer: true });
  assert.deepEqual(m.byRoute['fear-7'].completedDays, [1, 2, 3]);
  assert.equal(m.byRoute['fear-7'].activeDay, 4);
  assert.deepEqual(m.byRoute['joy-7'].completedDays, [1], 'новий маршрут підтягується');
});

test('A-прогрес: фрази додаються, а не заміняються', () => {
  const local = { savedPhrases: [{ text: 'A' }], byRoute: {} };
  const remote = { savedPhrases: [{ text: 'B' }, { text: 'a' }], byRoute: {} };
  const m = mergeFromServer(local, remote, { remoteNewer: true });
  const texts = m.savedPhrases.map(p => p.text);
  assert.ok(texts.includes('A'), 'загубити власне речення людини неприйнятно');
  assert.ok(texts.includes('B'));
  assert.equal(m.savedPhrases.length, 2, 'той самий текст не дублюється');
});

test('A-прогрес: порожня відповідь сервера нічого не ламає', () => {
  const local = { completedDays: [1], byRoute: {} };
  const m = mergeFromServer(local, null, { remoteNewer: true });
  assert.deepEqual(m.completedDays, [1]);
});

// ── Сховище ─────────────────────────────────────────────────────────

function fakeProgressDb() {
  const rows = new Map();
  return {
    async exec() {},
    prepare(sql) {
      return { bind(...a) { return {
        async first() {
          if (/SELECT data, at FROM progress/.test(sql)) return rows.get(a[0]) || null;
          return null;
        },
        async run() {
          if (/INSERT INTO progress/.test(sql)) rows.set(a[0], { data: a[1], at: a[2] });
          if (/DELETE FROM progress/.test(sql)) rows.delete(a[0]);
          return { success: true };
        },
      }; } };
    },
    __rows: rows,
  };
}

test('A-прогрес: збережене читається назад', async () => {
  const db = fakeProgressDb();
  await saveProgress(db, 't07', { completedDays: [1, 2], v: 1 }, 1000);
  const got = await loadProgress(db, 't07');
  assert.deepEqual(got.data.completedDays, [1, 2]);
  assert.equal(got.at, 1000);
});

test('A-прогрес: чужого прогресу не видно', async () => {
  const db = fakeProgressDb();
  await saveProgress(db, 't07', { completedDays: [1] });
  assert.equal((await loadProgress(db, 'хтось-інший')).data, null);
});

test('A-прогрес: завеликий знімок не приймається', async () => {
  const db = fakeProgressDb();
  const huge = { junk: 'x'.repeat(MAX_PROGRESS_BYTES + 10) };
  await assert.rejects(() => saveProgress(db, 't07', huge), /progress_too_big/);
});

test('A-прогрес: зіпсований рядок не валить застосунок', async () => {
  const db = fakeProgressDb();
  db.__rows.set('t07', { data: 'не json', at: 5 });
  const got = await loadProgress(db, 't07');
  assert.equal(got.data, null, 'краще порожньо, ніж виняток на старті');
});

test('A-прогрес: видалення стирає рядок', async () => {
  const db = fakeProgressDb();
  await saveProgress(db, 't07', { completedDays: [1] });
  await deleteProgress(db, 't07');
  assert.equal((await loadProgress(db, 't07')).data, null);
});

// ── Доступ ──────────────────────────────────────────────────────────

const { default: worker } = await import('../worker/index.js');

test('A-прогрес: без перепустки прогрес не віддається', async () => {
  const res = await worker.fetch(new Request('https://example.com/api/progress/get', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}',
  }), { INVITE_SECRET: 'секрет', DB: fakeProgressDb(), ASSETS: { fetch: () => new Response('') } });
  assert.equal(res.status, 403);
});

// ── A5: «видалити всі дані» має видаляти все ────────────────────────
//
// Аудит 12.11.2026: store.wipe() стирав sia.v1 і sia.events, але НЕ
// чергу sia.events.queue. Подія про саме видалення сідала в цю чергу й
// переживала стирання.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, '..', 'src', 'app', 'app.js'), 'utf8');

test('A5: clearLog стирає і журнал, і чергу', async () => {
  const mem = new Map();
  globalThis.window = { localStorage: {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  } };
  globalThis.localStorage = globalThis.window.localStorage;
  try {
    const { clearLog } = await import('../src/lib/analytics.js?' + Math.random());
    mem.set('sia.events', '[{"e":1}]');
    mem.set('sia.events.queue', '[{"e":2}]');
    clearLog();
    assert.equal(mem.has('sia.events'), false);
    assert.equal(mem.has('sia.events.queue'), false, 'черга переживала видалення');
  } finally { delete globalThis.window; delete globalThis.localStorage; }
});

test('A5: видалення чіпає всі п’ять місць, де лежать дані', () => {
  // Перевірка по джерелу: сам обробник живе в DOM-коді, але його склад —
  // це обіцянка, а не деталь реалізації.
  const i = appSrc.indexOf('onWipe:');
  assert.ok(i > 0, 'обробник видалення зник');
  // Коментарі прибираються: інакше перевірка порядку ловить згадку
  // store.wipe() у поясненні вище за сам виклик.
  const block = appSrc.slice(i, i + 2000)
    .split('\n').filter(l => !l.trim().startsWith('//')).join('\n');
  for (const call of ['store.wipe()', 'clearLog()', 'clearPass()', 'clearDevice()', 'wipeRemote()']) {
    assert.ok(block.includes(call), `видалення більше не викликає ${call}`);
  }
  assert.ok(block.indexOf('await flush()') < block.indexOf('store.wipe()'),
    'подію треба відправити ДО стирання, інакше вона піде разом із чергою');
  assert.ok(block.indexOf('wipeRemote()') < block.indexOf('clearPass()'),
    'прогрес на сервері стирається ДО того, як зникне перепустка');
});
