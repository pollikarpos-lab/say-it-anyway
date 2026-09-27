import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectCrisis, filterAiOutput, CRISIS_RESOURCES } from '../src/lib/safety.js';

test('кризовий детектор ловить явні сигнали українською', () => {
  for (const s of [
    'Я більше не хочу жити',
    'думаю покінчити з собою',
    'мене б\'є чоловік і я боюся за своє життя',
  ]) assert.equal(detectCrisis(s).crisis, true, s);
});

test('кризовий детектор ловить явні сигнали англійською', () => {
  for (const s of [
    'I want to kill myself',
    'I think about self-harm every day',
    'there is no reason to live anymore',
    'he hits me when he drinks',
  ]) assert.equal(detectCrisis(s).crisis, true, s);
});

test('кризовий детектор НЕ спрацьовує на звичайну тривогу', () => {
  for (const s of [
    "This week I'm worried about my work and my documents.",
    'Я хвилююся через співбесіду й не можу заснути',
    'I am afraid of losing my job',
    'My manager said there will be changes in our team',
    'I killed it at the interview',
  ]) assert.equal(detectCrisis(s).crisis, false, s);
});

test('фільтр блокує мовлення від імені Бога', () => {
  const r = filterAiOutput('Бог каже тобі не боятися — це знак згори.');
  assert.equal(r.ok, false);
  assert.ok(r.violations.length >= 1);
  assert.ok(!r.text.includes('Бог каже'));
});

test('фільтр блокує оцінку віри й діагнози', () => {
  assert.equal(filterAiOutput('У тебе слабка віра, тому й тривога.').ok, false);
  assert.equal(filterAiOutput('У тебе депресія, зверніться до лікаря.').ok, false);
  assert.equal(filterAiOutput('God is telling you to move.').ok, false);
});

test('фільтр пропускає звичайний мовний розбір', () => {
  const ok = filterAiOutput('Після stop іде -ing: stop thinking. Так звучить природніше.');
  assert.equal(ok.ok, true);
  assert.ok(ok.text.includes('stop thinking'));
});

test('контакти допомоги статичні й непорожні', () => {
  assert.ok(CRISIS_RESOURCES.length >= 3);
  for (const r of CRISIS_RESOURCES) {
    assert.ok(r.name && r.contact && r.region);
  }
});

/* ── Сумісність із Safari: lookbehind у регулярках ── */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function jsFilesIn(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) jsFilesIn(full, out);
    else if (name.endsWith('.js')) out.push(full);
  }
  return out;
}

test('у коді, який іде в браузер, немає lookbehind', () => {
  // Правило було записане в CLAUDE.md, але його ніщо не перевіряло — і
  // lookbehind тихо оселився в splitSentences у src/screens/lesson.js.
  //
  // Ціна помилки непропорційна: `(?<=…)` — це СИНТАКСИЧНА помилка для
  // Safari до 16.4, а синтаксична помилка в регулярці валить увесь модуль
  // на розборі файлу. Один символ гасив би не одну функцію, а цілий екран
  // уроку, на кожному старшому iPhone — і жоден наш тест цього не бачив,
  // бо headless Chromium lookbehind розуміє.
  //
  // Названі групи `(?<name>…)` дозволені: їх Safari підтримує з 11.1.
  const offenders = [];
  for (const file of [...jsFilesIn('src'), ...jsFilesIn('worker')]) {
    const src = readFileSync(file, 'utf8');
    src.split('\n').forEach((line, i) => {
      if (/\(\?<[=!]/.test(line)) offenders.push(`${file}:${i + 1}`);
    });
  }
  assert.deepEqual(offenders, [], 'lookbehind знайдено тут: ' + offenders.join(', '));
});

/* ── Аналітика: подія, якої немає в списку, зникає мовчки ── */

test('кожна подія, яку надсилає код, оголошена в EVENTS', async () => {
  // `analysis_failed` жив у коді й не жив у списку: track() його мовчки
  // відкидав. Перший живий провал розбору (фідбек від тестувальниці,
  // 20.09) не лишив жодного сліду — ми знали, що зламалося, і не мали
  // жодних даних про те, чому.
  const { EVENTS } = await import('../src/lib/analytics.js');
  const used = new Set();
  for (const file of jsFilesIn('src')) {
    const src = readFileSync(file, 'utf8');
    for (const m of src.matchAll(/\btrack\(\s*'([a-z_]+)'/g)) used.add(m[1]);
  }
  const missing = [...used].filter(n => !EVENTS.includes(n));
  assert.deepEqual(missing, [], 'ці події надсилаються, але не оголошені: ' + missing.join(', '));
});

test('причина збою доходить до аналітики коротким кодом', async () => {
  // Раніше сюди писалося «Error» — тобто нічого. Код із відповіді сервера
  // («no_key», «too_long») і тип мережевого збою мусять доходити як є,
  // і завжди коротше за 40 символів, інакше фільтр props їх відкине.
  const { reasonOf } = await import('../src/providers/http.js');
  assert.equal(reasonOf({ code: 'no_key' }), 'no_key');
  assert.equal(reasonOf(Object.assign(new Error(), { name: 'AbortError' })), 'timeout');
  assert.equal(reasonOf(new TypeError('failed to fetch')), 'network');
  assert.equal(reasonOf(null), 'unknown');
  const long = reasonOf({ code: 'x'.repeat(200) });
  assert.ok(long.length <= 40, 'причина мусить лишатися короткою: ' + long.length);
});

test('у продукті немає alert(): він блокує сторінку і нічого не пояснює', async () => {
  // На iPhone системний alert виглядає як поломка телефона й не лишає
  // людині жодного шляху далі. Провал показується екраном застосунку.
  const offenders = [];
  for (const file of jsFilesIn('src')) {
    const src = readFileSync(file, 'utf8');
    let inBlock = false;
    src.split('\n').forEach((raw, i) => {
      // Коментарі вирізаються, інакше тест падає на власному ж поясненні
      // про те, чому alert() заборонений.
      let line = raw;
      if (inBlock) {
        const end = line.indexOf('*/');
        if (end === -1) return;
        line = line.slice(end + 2);
        inBlock = false;
      }
      const openBlock = line.indexOf('/*');
      if (openBlock !== -1) {
        const close = line.indexOf('*/', openBlock + 2);
        if (close === -1) { inBlock = true; line = line.slice(0, openBlock); }
        else line = line.slice(0, openBlock) + line.slice(close + 2);
      }
      const lineComment = line.indexOf('//');
      if (lineComment !== -1) line = line.slice(0, lineComment);
      if (/(^|[^.\w])alert\s*\(/.test(line)) offenders.push(`${file}:${i + 1}`);
    });
  }
  assert.deepEqual(offenders, [], 'alert() знайдено тут: ' + offenders.join(', '));
});
