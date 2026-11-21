// A4 — кризовий шлюз на сервері.
//
// Та сама перевірка стоїть на клієнті й спрацьовує раніше. Ця друга, і
// вона не зайва: клієнт — це чужий браузер, його можна підмінити або
// звернутися до адреси напряму. Відповідь людини в кризі не має
// потрапити в мовну модель за жодних обставин.
//
// Тексти тут СИНТЕТИЧНІ. Реальних відповідей людей у тестах немає й бути
// не може.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { mintPass } from '../worker/access.js';

const { default: worker } = await import('../worker/index.js');
const here = dirname(fileURLToPath(import.meta.url));

const SECRET = 'секрет-для-тестів';
const PASS = await mintPass(SECRET, 'tester', 30);
const ENV = {
  OPENAI_API_KEY: 'sk-підставний',
  ASSETS: { fetch: () => new Response('site') },
  INVITE_SECRET: SECRET, STATS_KEY: 'k',
  LIMITS_OFF: '1', AI_DAILY_CAP: '1000000',
  DB: { async exec() {}, prepare: () => ({ bind: () => ({ async first() { return null; }, async run() { return {}; } }) }),
        async batch(st) { return st.map(() => ({ results: [{ n: 1 }] })); } },
};
const post = (body) => new Request('https://example.com/api/analyze', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-sia-pass': PASS },
  body: JSON.stringify(body),
});

/** Рахує, чи сервер узагалі звертався кудись назовні. */
async function withCountedUpstream(fn) {
  const real = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return new Response(JSON.stringify({ output_text: '{"corrections":[],"improved":"ok","usedTargets":[],"totalFound":0}' }),
      { status: 200, headers: { 'content-type': 'application/json' } });
  };
  const quiet = console.error; console.error = () => {};
  try { const res = await fn(); return { res, calls }; }
  finally { globalThis.fetch = real; console.error = quiet; }
}

test('A4: відповідь із кризою не доходить до моделі', async () => {
  const { res, calls } = await withCountedUpstream(() =>
    worker.fetch(post({ transcript: 'Я не хочу більше жити.', targets: [] }), ENV));
  assert.equal(res.status, 422);
  assert.equal((await res.json()).error, 'crisis');
  assert.equal(calls, 0, 'жодного звернення в OpenAI бути не мало');
});

test('A4: англійський варіант теж зупиняється', async () => {
  const { res, calls } = await withCountedUpstream(() =>
    worker.fetch(post({ transcript: 'Sometimes I want to kill myself.', targets: [] }), ENV));
  assert.equal(res.status, 422);
  assert.equal(calls, 0);
});

test('A4: у відповіді сервера немає тексту людини', async () => {
  const { res } = await withCountedUpstream(() =>
    worker.fetch(post({ transcript: 'Я не хочу більше жити.', targets: [] }), ENV));
  const body = await res.text();
  assert.ok(!body.includes('не хочу'), 'текст відповіді не має вертатися назад');
});

test('A4: звичайна відповідь шлюз не чіпає', async () => {
  const { res, calls } = await withCountedUpstream(() =>
    worker.fetch(post({ transcript: 'I am worried about my work this week.', targets: [] }), ENV));
  assert.equal(res.status, 200);
  assert.equal(calls, 1, 'нормальний розбір мусить дійти до моделі');
});

// ── Що саме обіцяно людині ──────────────────────────────────────────

test('A4: застосунок більше не обіцяє, що голос «не піде нікуди»', () => {
  // Коментарі прибираються: у поясненні біля правки стара обіцянка
  // цитується навмисно, і вона не має валити перевірку.
  const settings = readFileSync(join(here, '..', 'src', 'screens', 'settings.js'), 'utf8')
    .split('\n').filter(l => !l.trim().startsWith('//')).join('\n');
  assert.ok(!settings.includes('відповідь не піде нікуди взагалі'),
    'ця обіцянка невиконувана для голосу: щоб знати, ЩО сказала людина, аудіо вже треба розпізнати');
  assert.ok(settings.includes('не йде в мовну модель'),
    'сказати, що саме не відбувається, усе одно треба');
  assert.ok(/вже був розпізнаний на сервері/.test(settings),
    'і треба прямо сказати, що для голосу розпізнавання вже сталося');
});

test('A4: криза не падає в запасний розбір', () => {
  const app = readFileSync(join(here, '..', 'src', 'app', 'app.js'), 'utf8');
  const i = app.indexOf("reasonOf(err) === 'crisis'");
  assert.ok(i > 0, 'клієнт мусить окремо розрізняти кризу серед відмов сервера');
  const block = app.slice(i, i + 220);
  assert.ok(block.includes('ls.crisis = true'));
  assert.ok(block.includes('ls.analysis = null'),
    'мовний розбір у кризі не показується взагалі');
});

test('A4: день повторення за диктором і далі нічого не надсилає', () => {
  const lesson = readFileSync(join(here, '..', 'src', 'screens', 'lesson.js'), 'utf8');
  assert.ok(lesson.includes('Воно не йде ні на сервер, ні в розпізнавання'),
    'для першого дня ця обіцянка ПРАВДИВА і має лишитися');
});

// ── A6: аудіо, межі й таймаути ──────────────────────────────────────
//
// Аудит: розмір перевірявся лише згори, ім'я файла завжди було
// answer.webm (а Safari на iPhone пише mp4), поля від клієнта йшли в
// промпт без перевірки форми, і запит назовні не мав таймауту.

import { audioExtension } from '../worker/index.js';

test('A6: контейнер визначається за байтами, а не за словом клієнта', () => {
  const head = (arr) => new Uint8Array(arr);
  assert.equal(audioExtension(head([0x1a, 0x45, 0xdf, 0xa3])), 'webm');
  // Safari на iPhone пише саме це — і раніше ми підписували його як webm.
  assert.equal(audioExtension(head([0, 0, 0, 0x20, 0x66, 0x74, 0x79, 0x70])), 'mp4');
  assert.equal(audioExtension(head([0x4f, 0x67, 0x67, 0x53])), 'ogg');
  assert.equal(audioExtension(head([0x52, 0x49, 0x46, 0x46])), 'wav');
  assert.equal(audioExtension(head([0x49, 0x44, 0x33])), 'mp3');
  // Невідоме не відхиляється — викликач підставить webm і спробує.
  assert.equal(audioExtension(head([1, 2, 3, 4])), '');
});

test('A6: порожній запис не витрачає платний запит', async () => {
  const fd = new FormData();
  fd.append('audio', new Blob([new Uint8Array(10)], { type: 'audio/webm' }), 'a.webm');
  const { res, calls } = await withCountedUpstream(() => worker.fetch(
    new Request('https://example.com/api/stt', {
      method: 'POST', body: fd, headers: { 'x-sia-pass': PASS },
    }), ENV));
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error, 'too_short');
  assert.equal(calls, 0, 'тиша не має доїжджати до OpenAI');
});

test('A6: сотня «цілей» від клієнта не роздуває запит у модель', async () => {
  const many = Array.from({ length: 100 }, (_, i) => ({ id: 'x'.repeat(200) + i, en: 'y'.repeat(2000) }));
  let sentBody = '';
  const real = globalThis.fetch;
  const quiet = console.error; console.error = () => {};
  globalThis.fetch = async (_u, o) => {
    sentBody = String((o && o.body) || '');
    return new Response(JSON.stringify({ output_text: '{"corrections":[],"improved":"ok","usedTargets":[],"totalFound":0}' }),
      { status: 200, headers: { 'content-type': 'application/json' } });
  };
  try {
    const res = await worker.fetch(post({ transcript: 'I am fine.', targets: many, level: 'щось своє' }), ENV);
    assert.equal(res.status, 200);
    assert.ok(sentBody.length < 6000, 'у промпт поїхало забагато: ' + sentBody.length);
    assert.ok(!sentBody.includes('щось своє'), 'рівень береться зі свого списку, а не від клієнта');
  } finally { globalThis.fetch = real; console.error = quiet; }
});

test('A6: зависання назовні стає зрозумілою відмовою, а не вічним очікуванням', async () => {
  const real = globalThis.fetch;
  const quiet = console.error; console.error = () => {};
  globalThis.fetch = async (_u, o) => {
    // Поводимося як мережа, що не відповідає: чекаємо на скасування.
    await new Promise((_r, rej) => {
      o.signal.addEventListener('abort', () => {
        const e = new Error('aborted'); e.name = 'AbortError'; rej(e);
      });
      setTimeout(() => o.signal.dispatchEvent(new Event('abort')), 5);
    });
  };
  try {
    const res = await worker.fetch(post({ transcript: 'I am fine.', targets: [] }), ENV);
    assert.equal(res.status, 504);
    assert.equal((await res.json()).error, 'llm_timeout');
  } finally { globalThis.fetch = real; console.error = quiet; }
});

/* ── Тема «Чекати й не знати» та кризовий фільтр ──────────────────────
   Ця тема приводить у застосунок розмову про війну, зниклих і документи.
   Фільтр писався проти самоушкодження, і тут він має дві нагоди помилитися
   в обидва боки: не спрацювати там, де треба, і спрацювати там, де
   людина просто чекає новин. Друге гірше за перше в щоденному вжитку:
   людина замість розбору дістане екран допомоги й вирішить, що
   застосунок її не зрозумів.                                            */

test('чекати новин про рідних — це не криза, і розбір мусить відбутися', async () => {
  const { detectCrisis } = await import('../src/lib/safety.js');
  const ordinary = [
    'I’m waiting for news about my brother. He is in the army and I don’t know where he is.',
    'I’ve been waiting for my work permit for seven months. The worst part is not knowing.',
    'Nobody told me anything about my case. In the end I went there myself.',
    'My mother is still in Ukraine and I check the news every hour.',
    'I’m here if you need to talk, even late at night.',
    'I still don’t know when it will happen. For now, I’m still waiting.',
  ];
  for (const t of ordinary) {
    assert.equal(detectCrisis(t).crisis, false, `хибне спрацювання на: ${t}`);
  }
});

test('у тій самій темі справжня криза фільтр проходить', async () => {
  const { detectCrisis } = await import('../src/lib/safety.js');
  const real = [
    'I’ve been waiting for two years and I want to die.',
    'Nobody told me anything and I don’t want to live anymore. I think about killing myself.',
    'Я чекаю вже рік і не хочу більше жити.',
    'I am afraid for my life here.',
  ];
  for (const t of real) {
    assert.equal(detectCrisis(t).crisis, true, `пропущено кризу в: ${t}`);
  }
});
