// A1 на боці браузера: перепустка закритого тесту.
//
// Головне, що тут перевіряється, — не «зберігається чи ні», а дві межі:
// сміття не стає перепусткою, і параметр не лишається в адресному рядку.

import test from 'node:test';
import assert from 'node:assert/strict';

/** Мінімальне вікно зі сховищем і історією, як їх бачить браузер. */
function withWindow(href, fn) {
  const mem = new Map();
  const replaced = [];
  globalThis.window = {
    localStorage: {
      getItem: (k) => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => mem.set(k, String(v)),
      removeItem: (k) => mem.delete(k),
    },
    location: { href },
    history: { replaceState: (_s, _t, url) => replaced.push(url) },
  };
  try { return fn({ mem, replaced }); }
  finally { delete globalThis.window; }
}

const mod = () => import('../src/lib/pass.js?' + Math.random());

test('A1: перепустка з посилання зберігається', async () => {
  const { adoptPassFromUrl, getPass, hasPass } = await mod();
  await withWindow('https://app.example/?pass=v1.abc_DEF-123.sig_XYZ', ({ mem }) => {
    assert.equal(adoptPassFromUrl(window.location, window.history), true);
    assert.equal(hasPass(), true);
    assert.equal(getPass(), 'v1.abc_DEF-123.sig_XYZ');
    assert.ok(mem.has('sia.pass'));
  });
});

test('A1: перепустка прибирається з адресного рядка', async () => {
  const { adoptPassFromUrl } = await mod();
  await withWindow('https://app.example/?pass=v1.a.b&utm=x', ({ replaced }) => {
    adoptPassFromUrl(window.location, window.history);
    assert.equal(replaced.length, 1, 'адресу мали переписати');
    assert.ok(!replaced[0].includes('pass='), 'перепустка лишилася в адресі');
    assert.ok(replaced[0].includes('utm=x'), 'решту параметрів чіпати не можна');
  });
});

test('A1: сміття не стає перепусткою', async () => {
  const { setPass, hasPass } = await mod();
  await withWindow('https://app.example/', () => {
    assert.equal(setPass('щось не те'), false);
    assert.equal(setPass('v2.a.b'), false, 'чужа версія формату');
    assert.equal(setPass(''), false);
    assert.equal(hasPass(), false);
  });
});

test('A1: без перепустки hasPass каже «ні», а не падає', async () => {
  const { hasPass, getPass } = await mod();
  await withWindow('https://app.example/', () => {
    assert.equal(hasPass(), false);
    assert.equal(getPass(), '');
  });
});

test('A1: без сховища взагалі нічого не падає', async () => {
  const { hasPass, getPass, clearPass } = await mod();
  globalThis.window = { get localStorage() { throw new Error('нема сховища'); } };
  try {
    assert.equal(hasPass(), false);
    assert.equal(getPass(), '');
    clearPass();
  } finally { delete globalThis.window; }
});

test('A1: перепустку можна стерти', async () => {
  const { setPass, clearPass, hasPass } = await mod();
  await withWindow('https://app.example/', () => {
    setPass('v1.a.b');
    assert.equal(hasPass(), true);
    clearPass();
    assert.equal(hasPass(), false, 'без цього «видалити все» було б неправдою');
  });
});

// ── Що саме бачить людина, коли AI недоступний ──────────────────────

import { fallbackReasonNote } from '../src/screens/lesson.js';

test('A1: причина недоступності AI називається, а не ховається за «збоєм»', () => {
  assert.match(fallbackReasonNote({ reason: 'no_pass' }), /закритого тесту/);
  assert.match(fallbackReasonNote({ reason: 'ai_off' }), /тимчасово вимкнен/);
  assert.match(fallbackReasonNote({ reason: 'global_cap' }), /межу витрат/);
  assert.match(fallbackReasonNote({ reason: 'rate_limited' }), /Забагато запитів/);
  assert.match(fallbackReasonNote({}), /не спрацював/);
  // І в кожному випадку чесно сказано, хто перевіряв натомість.
  for (const r of ['no_pass', 'ai_off', 'global_cap', 'rate_limited', undefined]) {
    assert.match(fallbackReasonNote({ reason: r }), /набір правил/);
  }
});

// ── Код відновлення ─────────────────────────────────────────────────
//
// Прогрес на сервері прив'язаний не до перепустки, а до позначки людини.
// Якщо застосунок уміє показати цю позначку, людина, яка почистила
// браузер, може її назвати — і повернути свій тиждень.

test('A1: код відновлення читається зі справжньої перепустки', async () => {
  const { mintPass } = await import('../worker/access.js');
  const pass = await mintPass('секрет-для-тесту', 'oksana', 60);
  const { setPass, passId } = await mod();
  await withWindow('https://app.example/', () => {
    setPass(pass);
    assert.equal(passId(), 'oksana');
  });
});

test('A1: без перепустки коду немає, і нічого не падає', async () => {
  const { passId } = await mod();
  await withWindow('https://app.example/', () => {
    assert.equal(passId(), '');
  });
});

test('A1: зіпсована перепустка не дає вигаданого коду', async () => {
  const { passId } = await mod();
  await withWindow('https://app.example/', () => {
    globalThis.window.localStorage.setItem('sia.pass', 'v1.не-база64.підпис');
    assert.equal(passId(), '', 'краще порожньо, ніж код, якого немає');
  });
});
