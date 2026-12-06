// Показовий режим із посилання (?all=1).
//
// Потрібен, коли продукт дивиться людина, яка вирішує: блогер, партнер,
// незалежний спеціаліст. Для звичайного користувача нічого не
// змінюється — без параметра дні й теми відкриваються послідовно.
//
// Найважливіше тут: параметр має ЗНИКАТИ з адреси, а перепустка поруч —
// лишатися. Саме так влаштована перепустка, і дві різні поведінки в
// одному посиланні легко переплутати.

import test from 'node:test';
import assert from 'node:assert/strict';
import { wantsAll, stripDemo, adoptAllFromUrl, DEMO_PARAMS } from '../src/lib/demo.js';

test('режим вмикається лише явним параметром', () => {
  assert.equal(wantsAll('?all=1'), true);
  assert.equal(wantsAll('?demo=true'), true);
  assert.equal(wantsAll('?all=yes&pass=v1.abc'), true);
  assert.equal(wantsAll('?all=0'), false);
  assert.equal(wantsAll('?all=maybe'), false);
  assert.equal(wantsAll('?pass=v1.abc'), false, 'звичайна перепустка нічого не відкриває');
  assert.equal(wantsAll(''), false);
  assert.equal(wantsAll(null), false);
});

test('параметр зникає з адреси, а все інше лишається', () => {
  assert.equal(stripDemo('?all=1'), '');
  assert.equal(stripDemo('?all=1&pass=v1.abc'), '?pass=v1.abc');
  assert.equal(stripDemo('?pass=v1.abc&demo=1&x=2'), '?pass=v1.abc&x=2');
  assert.equal(stripDemo(''), '');
});

test('адреса чиститься, а режим вмикається рівно раз', () => {
  const calls = [];
  const win = {
    location: { pathname: '/', search: '?all=1&pass=v1.abc', hash: '#/route' },
    history: { replaceState: (_a, _b, url) => calls.push(url) },
  };
  assert.equal(adoptAllFromUrl(win), true);
  assert.deepEqual(calls, ['/?pass=v1.abc#/route'], 'перепустка лишилася, all зник');

  // Друга адреса без параметра — режим не вмикається й історія не чіпається.
  const quiet = { location: { pathname: '/', search: '?pass=v1.abc', hash: '' },
                  history: { replaceState: () => { throw new Error('не мало викликатися'); } } };
  assert.equal(adoptAllFromUrl(quiet), false);
});

test('без вікна нічого не падає', () => {
  assert.equal(adoptAllFromUrl(null), false);
  assert.equal(adoptAllFromUrl({}), false);
});

test('зламана історія не скасовує режим', () => {
  // Якщо браузер не дає переписати адресу, людина все одно має побачити
  // те, заради чого їй дали посилання.
  const win = {
    location: { pathname: '/', search: '?all=1', hash: '' },
    history: { replaceState: () => { throw new Error('заборонено'); } },
  };
  assert.equal(adoptAllFromUrl(win), true);
});

test('назви параметра оголошені явно', () => {
  assert.deepEqual(DEMO_PARAMS, ['all', 'demo']);
});
