// Що буде, якщо людина почистить браузер.
//
// Увесь прогрес живе у `localStorage` браузера. На сервері він теж є —
// але ключем до нього служить перепустка, яка лежить у тому самому
// `localStorage`. Почистила браузер — втратила ключ, і тиждень роботи
// лежить на сервері недосяжний.
//
// Цей файл не вигадує, як має бути. Він перевіряє, як є насправді, і
// закріплює єдиний шлях назад: **та сама позначка людини (`id`)
// відмикає той самий прогрес.** Поки це правда, жоден пройдений день не
// втрачається назавжди — досить видати посилання з тим самим id.

import test from 'node:test';
import assert from 'node:assert/strict';
import { mintPass, verifyPass } from '../worker/access.js';
import { saveProgress, loadProgress } from '../worker/progress.js';
import { toServer, mergeFromServer } from '../src/lib/sync-shape.js';

const SECRET = 'секрет-для-тесту';

function fakeDb() {
  const rows = new Map();
  return {
    async exec() {},
    prepare(sql) {
      return { bind(...a) { return {
        async first() {
          if (/SELECT data, at FROM progress/.test(sql)) return rows.get(a[0]) || null;
          if (/FROM revoked/.test(sql)) return null;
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

/** Стан людини після тижня роботи. */
const ПІСЛЯ_ТИЖНЯ = {
  onboarded: true, mode: 'christian', comfort: 'low',
  activeRoute: 'fear-7', activeDay: 7, completedDays: [1, 2, 3, 4, 5, 6],
  lessons: { 6: { completed: true, speechMs: 51000 } },
  byRoute: { 'fear-7': { activeDay: 7, completedDays: [1, 2, 3, 4, 5, 6], lessons: {} } },
};

test('прогрес справді лежить на сервері, а не лише в телефоні', async () => {
  const db = fakeDb();
  const pass = await mintPass(SECRET, 'oksana', 60);
  const { ok, id } = await verifyPass(SECRET, pass);
  assert.ok(ok);
  await saveProgress(db, id, toServer(ПІСЛЯ_ТИЖНЯ));
  const got = await loadProgress(db, id);
  assert.deepEqual(got.data.completedDays, [1, 2, 3, 4, 5, 6]);
});

test('ПОЧИЩЕНИЙ БРАУЗЕР: без перепустки прогрес на сервері недосяжний', async () => {
  const db = fakeDb();
  const pass = await mintPass(SECRET, 'oksana', 60);
  const { id } = await verifyPass(SECRET, pass);
  await saveProgress(db, id, toServer(ПІСЛЯ_ТИЖНЯ));

  // Браузер почищено: перепустки немає. Сервер не знає, кого питати.
  const порожньо = await verifyPass(SECRET, '');
  assert.equal(порожньо.ok, false, 'порожня перепустка не має відмикати нічого');

  // Рядок на сервері цілий — просто ключа до нього більше немає.
  assert.equal(db.__rows.size, 1, 'прогрес не зник, він лише став недосяжним');
});

test('ШЛЯХ НАЗАД: нова перепустка з тим самим id відмикає той самий тиждень', async () => {
  const db = fakeDb();
  const стара = await mintPass(SECRET, 'oksana', 60);
  await saveProgress(db, (await verifyPass(SECRET, стара)).id, toServer(ПІСЛЯ_ТИЖНЯ));

  // Олег видає нове посилання тій самій людині — з тією самою позначкою.
  const нова = await mintPass(SECRET, 'oksana', 30);
  assert.notEqual(нова, стара, 'це справді інша перепустка');
  const { ok, id } = await verifyPass(SECRET, нова);
  assert.ok(ok);

  const повернулося = await loadProgress(db, id);
  assert.deepEqual(
    повернулося.data.completedDays, [1, 2, 3, 4, 5, 6],
    'тиждень має повернутися: інакше людина, яка почистила кеш, втрачає все назавжди'
  );
});

test('ШЛЯХ НАЗАД: прогрес із сервера лягає на порожній браузер', () => {
  const чистий = { onboarded: false, activeDay: 1, completedDays: [], byRoute: {} };
  const з_сервера = toServer(ПІСЛЯ_ТИЖНЯ);
  const злитий = mergeFromServer(чистий, з_сервера, { remoteNewer: true });
  assert.deepEqual(злитий.completedDays, [1, 2, 3, 4, 5, 6]);
  assert.equal(злитий.activeDay, 7);
  assert.deepEqual(злитий.byRoute['fear-7'].completedDays, [1, 2, 3, 4, 5, 6]);
});

test('чужа позначка не відмикає чужий тиждень', async () => {
  const db = fakeDb();
  await saveProgress(db, (await verifyPass(SECRET, await mintPass(SECRET, 'oksana', 60))).id,
    toServer(ПІСЛЯ_ТИЖНЯ));
  const інша = await verifyPass(SECRET, await mintPass(SECRET, 'nazar', 60));
  assert.equal((await loadProgress(db, інша.id)).data, null);
});

test('БЕЗ ПЕРЕПУСТКИ: у безкоштовному режимі на сервері немає нічого', async () => {
  // Людина без персонального посилання працює лише в браузері. Це і є
  // справжня діра: тут нема чого відновлювати, бо нічого не збережено.
  const db = fakeDb();
  assert.equal(db.__rows.size, 0);
  const { ok } = await verifyPass(SECRET, 'v1.підробка.підпис');
  assert.equal(ok, false);
  assert.equal(db.__rows.size, 0, 'без чинної перепустки прогрес нікуди не їде');
});
