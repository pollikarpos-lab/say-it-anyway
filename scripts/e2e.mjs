#!/usr/bin/env node
/**
 * Наскрізний прогін застосунку в headless Chromium + знімки екранів.
 * Проходить усі сім днів маршруту підряд, як це робитиме людина.
 * Запуск:  node scripts/serve.mjs 5173 ./dist &   node scripts/e2e.mjs
 */
import { launch } from './cdp.mjs';
import { ROUTES } from '../src/content/routes.js';
import { getLesson } from '../src/content/lessons.js';
import { mkdirSync, writeFileSync } from 'node:fs';

const URL_BASE = process.env.SIA_URL || 'http://localhost:5173/index.html';
const SHOTS = new URL('../screenshots/', import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });

let pass = 0, fail = 0;
const results = [];
function check(name, ok, extra = '') {
  ok ? pass++ : fail++;
  results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
  console.log(`${ok ? '  ok' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
}

const clickText = (t, tag = 'button') => `(() => {
  const el = [...document.querySelectorAll(${JSON.stringify(tag)})]
    .find(b => b.textContent.trim().includes(${JSON.stringify(t)}) && !b.disabled);
  if (!el) return false; el.click(); return true;
})()`;
const clickSel = (s) => `(() => { const e = document.querySelector(${JSON.stringify(s)}); if(!e) return false; e.click(); return true; })()`;
const text = () => `document.getElementById('root').innerText`;
/**
 * Перемикання теми так, як це робить людина: дотик до зупинки на мапі,
 * далі кнопка у віконці. Списку тем більше немає.
 */
async function switchRoute(b, title) {
  await b.eval(`[...document.querySelectorAll('.isle')]
    .find(x => x.textContent.includes(${JSON.stringify(title)})).click()`);
  await new Promise(r => setTimeout(r, 300));
  await b.eval(clickText('Перейти до цієї теми'));
  await new Promise(r => setTimeout(r, 500));
}
/** Розкриває спойлер «Звідки цей текст» — <summary> не є кнопкою. */
const openDetails = () => `(() => { const d = document.querySelector('.ref details'); if(!d) return false; d.open = true; return true; })()`;
const strayValues = [];
/** Ловить null/undefined/NaN, що просочилися в текст екрана. */
function sweepStray(where, screenText) {
  const m = String(screenText).match(/(?:^|[\s>])(null|undefined|NaN)(?=[\s<.,:;!?]|$)/g);
  if (m) strayValues.push(`${where}: ${[...new Set(m.map(x => x.trim()))].join(', ')}`);
}
const wait = (ms) => new Promise(r => setTimeout(r, ms));
// innerText враховує text-transform: uppercase, тому порівнюємо без регістру
const has = (hay, needle) => String(hay).toLocaleLowerCase('uk').includes(String(needle).toLocaleLowerCase('uk'));

const b = await launch({ width: 390, height: 844, dsf: 2 });

// Кожен знімок екрана заразом перевіряється на просочені null/undefined/NaN:
// так перевірка їде разом зі знімками й нічого не треба дописувати вручну.
const rawShot = b.shot.bind(b);
b.shot = async (path, opts) => {
  try { sweepStray(path.split('/').pop(), await b.eval(text())); } catch {}
  return rawShot(path, opts);
};

/** Чекає на реальний стан, а не на «приблизно стільки мілісекунд». */
async function waitFor(expr, { timeout = 12000, every = 150, label = '' } = {}) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await b.eval(expr)) return true; } catch {}
    await wait(every);
  }
  console.log(`   (waitFor вичерпав час: ${label || expr})`);
  return false;
}
const analysisReady = () => waitFor(
  `window.__SIA__.lesson.transcript !== null && window.__SIA__.lesson.analysis !== null`,
  { label: 'транскрипція + розбір' });

/** Проходить «відкритий» день від кроку phrases до фіналу. */
async function walkOpenDay(day, o = {}) {
  await b.eval(clickText('Далі')); await wait(250);      // context → phrases
  await b.eval(clickText('Далі')); await wait(250);      // phrases → sample
  await b.eval(clickText('Я готовий відповідати')); await wait(250);
  await b.eval(clickText('Згоден, далі')); await wait(350);
  check(`д${day}: екран запису`, await b.eval(`!!document.querySelector('.mic')`));
  await recordInto('.mic', 2200);
  check(`д${day}: прослуховування свого запису`, has(await b.eval(text()), 'Послухай себе'));
  await b.eval(clickText('Надіслати на розбір'));
  await analysisReady(); await wait(250);
  check(`д${day}: транскрипція показана`, has(await b.eval(text()), 'Що почув застосунок'));
  await b.eval(clickText('Так, далі')); await wait(350);
  const n = await b.eval(`document.querySelectorAll('.fix').length`);
  check(`д${day}: показано ≤3 корекції`, n > 0 && n <= 3, `${n} шт.`);
  if (o.expectCorrection) {
    check(`д${day}: спіймано «${o.expectCorrection}»`, has(await b.eval(text()), o.expectCorrection));
  }
  if (o.shotPrefix) await b.shot(SHOTS + o.shotPrefix + '-corrections.png', { full: true });
  await b.eval(clickText('Показати природнішу версію')); await wait(350);
  const improved = await b.eval(`window.__SIA__.lesson.analysis.improved`);
  for (const w of (o.expectInProof || [])) {
    check(`д${day}: сенс збережено («${w}»)`, improved.includes(w), improved.slice(0, 70) + '…');
  }
  if (o.shotPrefix) await b.shot(SHOTS + o.shotPrefix + '-improved.png', { full: true });
  if (o.checkBottomReachable) {
    // Липка панель «Далі» не повинна назавжди ховати останній блок сторінки:
    // прокрутивши до кінця, користувач мусить бачити його повністю.
    const clear = await b.eval(`(() => {
      window.scrollTo(0, document.body.scrollHeight);
      const bar = document.querySelector('.actionbar');
      const cards = [...document.querySelectorAll('.card')];
      const last = cards[cards.length - 1];
      if (!bar || !last) return -1;
      return Math.round(bar.getBoundingClientRect().top - last.getBoundingClientRect().bottom);
    })()`);
    check(`д${day}: прокрутка до кінця показує останній блок над панеллю`, clear >= 0, `запас ${clear}px`);
    await b.eval(`window.scrollTo(0, 0)`); await wait(150);
  }
  if (o.expectUsed || o.expectUnused) {
    const used = await b.eval(`JSON.stringify(window.__SIA__.lesson.analysis.usedTargets)`);
    const list = JSON.parse(used);
    for (const id of (o.expectUsed || [])) {
      check(`д${day}: зараховано «${id}» — воно справді є в сирому тексті`, list.includes(id), list.join(','));
    }
    for (const id of (o.expectUnused || [])) {
      check(`д${day}: НЕ зараховано «${id}» — людина цього не казала`, !list.includes(id), list.join(','));
    }
  }
  await b.eval(clickText('Далі')); await wait(300);
  await b.eval(clickText('Зберегти цю фразу')); await wait(500);
  const done = await b.eval(text());
  check(`д${day}: урок завершено`, has(done, `День ${day} — пройдено`));
  if (o.nextLabel) check(`д${day}: кнопка веде далі`, has(done, o.nextLabel));
  if (o.shotPrefix) await b.shot(SHOTS + o.shotPrefix + '-complete.png', { full: true });
}

/** Записує репліку фейковим мікрофоном Chromium. */
async function recordInto(sel, ms = 2200) {
  await b.eval(clickSel(sel)); await wait(ms);
  await b.eval(clickSel(sel)); await wait(900);
}

try {
  /* ═══════════ 1. Лендинг ═══════════ */
  await b.goto(URL_BASE);
  await b.eval(`localStorage.clear(); location.hash=''; window.__SIA__ && window.__SIA__.render();`);
  await wait(400);
  const land = await b.eval(text());
  check('лендинг рендериться', has(land, 'Скажи англійською'));
  check('головна ідея на першому екрані', has(land, 'Твоя думка') && has(land, 'Навіть неідеально'));
  check('герой показує механіку парою карток',
    await b.eval(`!!document.querySelector('.hero-art .thought--original') && !!document.querySelector('.hero-art .thought--improved')`));
  check('є блок «як це працює» 01–03', has(land, 'Зупинися на хвилину'));
  // Головна перевага проти конкурентів названа на першому екрані,
  // а не схована в третьому пункті списку.
  check('на першому екрані сказано, що пояснення українською',
    has(land, 'Усі пояснення — українською'));
  check('немає горизонтального скролу (лендинг)',
    await b.eval('document.documentElement.scrollWidth <= window.innerWidth + 1'));
  await b.shot(SHOTS + '01-landing.png', { full: true });

  /* ═══════════ 2. Онбординг ═══════════ */
  check('CTA «Спробувати безкоштовно»', await b.eval(clickText('Спробувати безкоштовно')));
  await wait(300);
  check('онбординг: питання 1', has(await b.eval(text()), 'Як до тебе звертатися'));
  await b.shot(SHOTS + '02-onboarding.png');
  await b.eval(`(() => { const i = document.querySelector('input.field'); i.value='Олег'; i.dispatchEvent(new Event('input',{bubbles:true})); })()`);
  await b.eval(clickText('Далі')); await wait(250);
  check('онбординг: регіон', has(await b.eval(text()), 'Де ти зараз живеш'));
  await b.eval(clickText('США', '.choice')); await wait(350);
  check('онбординг: комфорт', has(await b.eval(text()), 'комфортно говорити'));
  await b.eval(clickText('Кілька речень можу', '.choice')); await wait(350);
  check('онбординг: нагадування', has(await b.eval(text()), 'Коли нагадувати'));
  await b.eval(clickText('Зранку', '.choice')); await wait(400);
  check('екран вибору режиму', has(await b.eval(text()), 'Що тобі ближче зараз'));
  await b.shot(SHOTS + '03-mode.png', { full: true });
  await b.eval(clickText('Я християнин', '.choice')); await wait(200);
  await b.eval(clickText('Почати')); await wait(450);

  // Теми на старті НЕ обирають: усі йдуть першою сімкою. Решта чотири
  // стоять на головному як замкнений анонс — видно, що є, але не
  // відкривається. Саме дотик до анонсу міряє інтерес.
  const homeTxt = await b.eval(text());
  check('новачок одразу потрапив у першу тему',
    await b.eval(`window.__SIA__.state.activeRoute === 'fear-7'
      && window.__SIA__.state.onboarded === true`));
  check('екрана вибору теми на старті більше немає', !has(homeTxt, 'З чого почнеш'));
  // КРИТЕРІЙ ПРИЙМАННЯ: доступний день видно без прокручування.
  //
  // Це єдина дія, заради якої людина відкрила застосунок. Він стояв під
  // числами, трофеєм і мапою, тобто за екран прокручування — і саме це
  // назвав зовнішній аудит.
  check('доступний день видно без прокручування',
    await b.eval(`(() => {
      const d = document.querySelector('.day.is-active');
      if (!d) return false;
      const r = d.getBoundingClientRect();
      return r.top >= 0 && r.top < window.innerHeight;
    })()`));
  check('мапа тем показана', has(homeTxt, 'ШЛЯХ') || has(homeTxt, 'Шлях'));
  check('усі чотири замкнені теми названі',
    ['Далеко від дому', 'Хто я, коли всі попереду',
     'Помітити, що вже є', 'Те, що я роблю'].every(t => has(homeTxt, t)));
  // Число береться з самого контенту, а не вписується рукою: тем
  // більшає, і тест із магічною вісімкою падав би на кожній новій темі,
  // не знайшовши жодної справжньої помилки.
  check(`на мапі рівно ${ROUTES.length} зупинок`,
    await b.eval(`document.querySelectorAll('.isle').length === ${ROUTES.length}`));
  check('перша тема — та, якою людина йде зараз',
    await b.eval(`document.querySelectorAll('.isle')[0].classList.contains('is-here')`));
  check(`замкнених зупинок ${ROUTES.length - 1}`,
    await b.eval(`document.querySelectorAll('.isle.is-locked').length === ${ROUTES.length - 1}`));
  check('у непройденої теми зірки порожні',
    await b.eval(`document.querySelector('.isle.is-here .isle__stars').textContent.trim() === '☆☆☆'`));

  // Замкнене мусить бути замкненим. Зупинка показує, що попереду, і не
  // сміє перемкнути тему.
  await b.eval(`[...document.querySelectorAll('.isle')]
    .find(x => x.textContent.includes('Далеко від дому')).click()`); await wait(300);
  const openedTxt = await b.eval(text());
  check('зупинка показує дні теми', has(openedTxt, 'Самітних — до дому'));
  check('сказано, коли тема відкриється', has(openedTxt, 'Відкриється після сьомого дня'));
  check('у віконці замкненої теми немає кнопки переходу',
    !has(openedTxt, 'Перейти до цієї теми'));
  check('дотик до замкненої зупинки НЕ перемикає тему',
    await b.eval(`window.__SIA__.state.activeRoute === 'fear-7'`));
  // Поля події лежать ПЛОСКО, без вкладеного props — перший варіант цієї
  // перевірки шукав e.props.route і тому не бачив нічого.
  check('дотик до замкненої зупинки записався як подія',
    await b.eval(`(JSON.parse(localStorage.getItem('sia.events') || '[]') || [])
      .some(e => e.name === 'route_peeked' && e.route === 'alone-7')`));
  await b.shot(SHOTS + '04-map.png', { full: true });
  await b.eval(clickText('Закрити')); await wait(250);

  // Далі прогін іде першим маршрутом. Починаємо з чистого аркуша:
  // саме перезавантаження, а не render(), бо localStorage.clear() не
  // чіпає стан, який уже лежить у пам'яті вкладки.
  await b.eval(`localStorage.clear()`);
  await b.goto(URL_BASE); await wait(600);
  await b.eval(clickText('Спробувати безкоштовно')); await wait(350);
  // Ім'я вводимо, а не пропускаємо: далі прогін перевіряє, що воно
  // збереглося й показується на головній.
  await b.eval(`(() => { const i = document.querySelector('input.field'); i.value='Олег'; i.dispatchEvent(new Event('input',{bubbles:true})); })()`);
  await b.eval(clickText('Далі')); await wait(300);
  for (const label of ['США', 'Кілька речень можу', 'Зранку']) {
    await b.eval(clickText(label)); await wait(300);
  }
  await b.eval(clickText('Я християнин', '.choice')); await wait(200);
  await b.eval(clickText('Почати')); await wait(450);

  /* ═══════════ 3. Маршрут ═══════════ */
  const routeTxt = await b.eval(text());
  check('маршрут на 7 днів видно', has(routeTxt, 'Твій маршрут на 7 днів'));
  check('усі 7 днів у списку', [1,2,3,4,5,6,7].every(n => has(routeTxt, 'День ' + n)));
  check('день 1 доступний', has(routeTxt, 'Доступний зараз'));
  check('день 2 замкнений до проходження дня 1', has(routeTxt, 'Відкриється, коли пройдеш день 1'));
  check('усі 7 днів написані — жодного «готується»', !has(routeTxt, 'Ще готується'));
  check('дні 2–7 замкнені до проходження попередніх',
    await b.eval(`[...document.querySelectorAll('.day')].filter(d => d.disabled).length === 6`));
  check('клікабельний рівно один день',
    await b.eval(`[...document.querySelectorAll('.day')].filter(d => !d.disabled).length === 1`));
  await b.shot(SHOTS + '04-route.png', { full: true });

  /* ═══════════════════════════════════════════
     ДЕНЬ 1 — повторення за диктором
     ═══════════════════════════════════════════ */
  await b.eval(clickSel('.day.is-active')); await wait(400);
  check('день 1 відкрився', has(await b.eval(text()), 'Не бійся'));
  check('це справді урок дня 1', await b.eval(`window.__SIA__.lesson.day === 1`));
  await b.shot(SHOTS + '10-day1-intro.png', { full: true });

  await b.eval(clickText('Почати')); await wait(250);
  check('д1: запитання не вимагає відповіді', has(await b.eval(text()), 'Відповідати не треба'));
  await b.eval(clickText('Далі')); await wait(250);

  const d1uk = await b.eval(text());
  check('д1: уривок українською (Огієнко)', has(d1uk, 'Бо не дав нам Бог духа страху'));
  check('д1: посилання й переклад', has(d1uk, 'II до Тимофія 1:7') && has(d1uk, 'Огієнка'));
  check('д1: звірка схована, а не показана', has(d1uk, 'Звідки цей текст') && !has(d1uk, 'bible.com'));
  await b.eval(openDetails()); await wait(150);
  const d1src = await b.eval(text());
  check('д1: звірка відкривається одним дотиком', has(d1src, 'bible.com') && has(d1src, 'only.bible'));
  await b.shot(SHOTS + '11-day1-scripture.png', { full: true });
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д1: уривок англійською (BSB)', has(await b.eval(text()), 'a spirit of fear'));
  await b.eval(clickText('Далі')); await wait(250);
  check('д1: контекст від людини', has(await b.eval(text()), 'Контекст — написала людина'));
  await b.eval(clickText('Далі')); await wait(250);
  check('д1: три фрази', has(await b.eval(text()), "I'm scared"));
  await b.eval(clickText('Далі')); await wait(250);

  const d1consent = await b.eval(text());
  check('д1: згода каже, що аудіо нікуди не йде', has(d1consent, 'не покидає твій телефон'));
  check('д1: «що обробляється — нічого»', has(d1consent, 'Нічого'));
  await b.shot(SHOTS + '12-day1-consent.png', { full: true });
  await b.eval(clickText('Згоден, далі')); await wait(350);

  check('д1: екран повторення', has(await b.eval(text()), 'Фраза 1 з 3'));
  check('д1: до запису головна дія — мікрофон, не «пропустити»',
    await b.eval(`![...document.querySelectorAll('.actionbar .btn--primary')].length`));
  check('д1: мікрофон на місці', await b.eval(`!!document.querySelector('.mic')`));
  check('д1: немає жодного розбору в кроках',
    await b.eval(`!window.__SIA__.lesson.analysis`));
  await b.shot(SHOTS + '13-day1-shadow.png', { full: true });

  for (let i = 1; i <= 3; i++) {
    await recordInto('.mic', 1600);
    check(`д1: фразу ${i} записано`, await b.eval(`Object.keys(window.__SIA__.lesson.shadowRec).length === ${i}`));
    if (i === 1) await b.shot(SHOTS + '14-day1-recorded.png', { full: true });
    if (i === 1) check('д1: після запису з\'явилася головна кнопка «Наступна фраза»',
      await b.eval(`!![...document.querySelectorAll('.actionbar .btn--primary')].length`));
    if (i === 1) {
      // Саме картка ВЛАСНОГО запису, а не програвач диктора: у ній була «null».
      const own = await b.eval(`(() => {
        const p = [...document.querySelectorAll('.player')]
          .find(e => e.innerText.includes('Як це прозвучало в тебе'));
        return p ? p.innerText.replace(/\\n/g, ' ⏎ ') : '(картки запису немає)';
      })()`);
      check('д1: картка власного запису знайдена', !own.startsWith('('), own);
      check('д1: у картці власного запису немає «null»', !/\bnull\b/.test(own), own);
    }
    if (i < 3) { await b.eval(clickText('Наступна фраза')); await wait(350); }
  }
  check('д1: аудіо лишилося у вкладці й не пішло в розпізнавання',
    await b.eval(`window.__SIA__.lesson.transcript === null`));
  await b.eval(clickText('Завершити')); await wait(500);

  const d1done = await b.eval(text());
  check('д1: урок завершено', has(d1done, 'День 1 — пройдено') && has(d1done, 'Ти сказав це уголос'));
  check('д1: трофей — фраза дня', has(d1done, 'anyway'));
  check('д1: показано секунди мовлення', /\d+/.test(d1done) && has(d1done, 'секунд'));
  check('д1: НЕМАЄ блоку конструкцій (нічого не оцінювали)', !has(d1done, 'Конструкції у твоїй відповіді'));
  check('д1: є молитва за режимом', has(d1done, 'Коротка молитва'));
  check('д1: є один крок', has(d1done, 'Один крок на сьогодні'));
  check('д1: кнопка веде на день 2', has(d1done, 'Далі: день 2'));
  await b.shot(SHOTS + '15-day1-complete.png', { full: true });

  /* ═══════════════════════════════════════════
     ДЕНЬ 2 — речення з рамки
     ═══════════════════════════════════════════ */
  await b.eval(clickText('Далі: день 2')); await wait(500);
  check('день 2 відкрився одразу після дня 1', await b.eval(`window.__SIA__.lesson.day === 2`));
  check('д1 позначено пройденим у стані', await b.eval(`window.__SIA__.state.completedDays.includes(1)`));

  // intro → question → uk → en → context → phrases → template
  for (const label of ['Почати', 'Далі', 'Тепер англійською', 'Далі', 'Далі', 'Далі']) {
    await b.eval(clickText(label)); await wait(250);
  }
  const d2t = await b.eval(text());
  check('д2: екран рамки', has(d2t, 'Збери своє речення'));
  check('д2: кнопка заблокована, поки не вибрано', await b.eval(
    `[...document.querySelectorAll('.actionbar button')].some(x => x.disabled)`));
  await b.shot(SHOTS + '20-day2-template.png', { full: true });

  await b.eval(clickText('anxious', '.chip')); await wait(250);
  await b.eval(clickText('go for a walk', '.chip')); await wait(250);
  check('д2: попередній перегляд зібрався',
    has(await b.eval(text()), 'When I feel anxious, I go for a walk. It helps a little.'));
  check('д2: кнопка розблокувалася', await b.eval(
    `[...document.querySelectorAll('.actionbar button')].every(x => !x.disabled)`));
  await b.shot(SHOTS + '21-day2-template-filled.png', { full: true });

  await b.eval(clickText('Це моє речення')); await wait(300);
  check('д2: речення збережено в стані',
    await b.eval(`window.__SIA__.lesson.templateSentence.includes('anxious')`));
  await b.eval(clickText('Згоден, далі')); await wait(350);
  check('д2: на екрані запису показано саме твоє речення',
    has(await b.eval(text()), 'Твоє речення'));
  await b.shot(SHOTS + '22-day2-record.png', { full: true });

  await recordInto('.mic', 2000);
  check('д2: перехід на прослуховування', has(await b.eval(text()), 'Послухай себе'));
  await b.eval(clickText('Надіслати на розбір'));
  await analysisReady(); await wait(250);

  const d2tr = await b.eval(text());
  check('д2: транскрипція показана', has(d2tr, 'Що почув застосунок'));
  check('д2: демо-режим чесно позначений', has(d2tr, 'НЕ розшифровка вашого голосу'));
  check('д2: демо-текст саме для дня 2',
    await b.eval(`window.__SIA__.lesson.transcript.text.includes('When I feel anxious')`));
  await b.eval(clickText('Так, далі')); await wait(350);

  const d2fix = await b.eval(text());
  const d2n = await b.eval(`document.querySelectorAll('.fix').length`);
  check('д2: показано ≤3 корекції', d2n > 0 && d2n <= 3, `${d2n} шт.`);
  check('д2: спіймано «for walk»', has(d2fix, 'for a walk'));
  check('д2: спіймано третю особу', has(d2fix, 'It helps'));
  await b.shot(SHOTS + '23-day2-corrections.png', { full: true });
  await b.eval(clickText('Показати природнішу версію')); await wait(350);

  const d2imp = await b.eval(text());
  check('д2: пара «як сказав ти» → «трохи природніше»',
    has(d2imp, 'Як сказав ти') && has(d2imp, 'Трохи природніше'));
  const d2improved = await b.eval(`window.__SIA__.lesson.analysis.improved`);
  check('д2: сенс збережено', ['anxious', 'walk', 'helps'].every(w => d2improved.includes(w)), d2improved);

  // «СКАЖИ ЩЕ РАЗ» — друга спроба сказати свою думку вголос.
  // Найпряміша практика мовлення, яка в нас є, і коштує вона нуль.
  check('друга спроба: пропозиція є на екрані розбору', has(d2imp, 'Скажи ще раз'));
  check('друга спроба: сказано, що нічого не записуємо', has(d2imp, 'Нічого не записуємо'));
  await b.eval(clickText('Я сказав ще раз')); await wait(250);
  const d2again = await b.eval(text());
  check('друга спроба: підтверджено без оцінки',
    has(d2again, 'Третій раз буде легшим') && !has(d2again, 'правильн'));
  check('друга спроба: записано в стан уроку',
    await b.eval(`window.__SIA__.lesson.saidAgain === true`));
  await b.shot(SHOTS + '24-day2-improved.png', { full: true });
  await b.eval(clickText('Далі')); await wait(300);
  await b.eval(clickText('Зберегти цю фразу')); await wait(450);

  const d2done = await b.eval(text());
  check('д2: урок завершено', has(d2done, 'День 2 — пройдено'));
  check('д2: кнопка веде на день 3', has(d2done, 'Далі: день 3'));
  await b.shot(SHOTS + '25-day2-complete.png', { full: true });

  /* ═══════════════════════════════════════════
     ДЕНЬ 3 — відкрита відповідь
     ═══════════════════════════════════════════ */
  await b.eval(clickText('Далі: день 3')); await wait(500);
  check('день 3 відкрився', await b.eval(`window.__SIA__.lesson.day === 3`));

  // intro → question → uk → en → context → phrases → sample → consent
  for (const label of ['Почати', 'Далі', 'Тепер англійською', 'Далі', 'Далі', 'Далі', 'Я готовий відповідати']) {
    await b.eval(clickText(label)); await wait(250);
  }
  const d3consent = await b.eval(text());
  check('д3: екран згоди', has(d3consent, 'Що станеться з твоїм голосом'));
  check('д3: немає заяв про шифрування', has(d3consent, 'не заявляємо про шифрування'));
  await b.eval(clickText('Згоден, далі')); await wait(350);

  check('д3: екран запису', await b.eval(`!!document.querySelector('.mic')`));

  // НАЙДОРОЖЧА ЗНАХІДКА ТЕСТУ НА ЛЮДЯХ (24.10.2026): тестувальниця пройшла
  // тиждень і аж у кінці зрозуміла, що конструкції треба було спробувати
  // вжити. Доти вона будувала речення з того, що вже вміла — тож галочки
  // міряли її наявний запас, а не поступ. Список мусить бути перед очима
  // саме тут, у момент запису, а не трьома екранами раніше.
  const d3rec = await b.eval(text());
  check('д3: конструкції видно в момент запису',
    getLesson(3, 'fear-7').targets.every(t => d3rec.includes(t.en)));
  check('д3: сказано, що їх варто спробувати', has(d3rec, 'Спробуй вжити хоч одну'));
  check('д3: і сказано, що це не обовʼязок',
    has(d3rec, 'Не обов') && has(d3rec, 'Своїми словами'));

  // Картка з конструкціями не сміє виштовхнути мікрофон за межу першого
  // екрана. Шукати кнопку запису доводиться КОЖНОМУ, а конструкції
  // пропустив один — ціна помилки тут вища за ту, яку картка лікує.
  // 667px — висота iPhone SE, найменшого реального екрана.
  const micBottom = await b.eval(
    `(() => { const m = document.querySelector('.mic');` +
    ` const r = m.getBoundingClientRect(); return Math.round(r.bottom + window.scrollY); })()`);
  check('д3: мікрофон лишається на першому екрані (667px)',
    micBottom <= 667, `низ кнопки на ${micBottom}px`);
  await b.shot(SHOTS + '30-day3-record.png', { full: true });
  await recordInto('.mic', 2400);
  check('д3: прослуховування свого запису', has(await b.eval(text()), 'Послухай себе'));
  await b.eval(clickText('Надіслати на розбір'));
  await analysisReady(); await wait(250);

  const d3tr = await b.eval(text());
  check('д3: транскрипція показана', has(d3tr, 'Що почув застосунок'));
  check('д3: є перевірка якості транскрипції', has(d3tr, 'Це схоже на те, що ти сказав'));
  check('д3: аудіо видалено після транскрипції', await b.eval('window.__SIA__.lesson.audioBlob === null'));
  await b.eval(clickText('Так, далі')); await wait(350);

  const d3n = await b.eval(`document.querySelectorAll('.fix').length`);
  check('д3: показано ≤3 корекції', d3n > 0 && d3n <= 3, `${d3n} шт.`);
  check('д3: пояснення українською', has(await b.eval(text()), 'Заперечення в теперішньому часі'));
  await b.shot(SHOTS + '31-day3-corrections.png', { full: true });
  await b.eval(clickText('Показати природнішу версію')); await wait(350);

  const d3imp = await b.eval(text());
  check('д3: пара карток відрендерена',
    await b.eval(`document.querySelectorAll('.thought--original').length === 1 && document.querySelectorAll('.thought--improved').length === 1`));
  const improved = await b.eval('window.__SIA__.lesson.analysis.improved');
  check('д3: сенс збережено', ['worried','work','manager','CV','hands'].every(w => improved.includes(w)));
  check('д3: конструкції показані без оцінки',
    has(d3imp, 'Конструкції у твоїй відповіді') && !/\b\d\s*\/\s*3\b/.test(d3imp));
  check('д3: є кнопка «Повторити за диктором»', has(d3imp, 'Повторити за диктором'));
  await b.shot(SHOTS + '32-day3-improved.png', { full: true });
  await b.eval(clickText('Далі')); await wait(300);
  check('д3: екран збереження фрази', has(await b.eval(text()), 'Одна фраза на повторення'));
  await b.eval(clickText('Зберегти цю фразу')); await wait(500);

  const d3done = await b.eval(text());
  check('д3: урок завершено', has(d3done, 'День 3 — пройдено') && has(d3done, 'Ти сказав це'));

  // ── A9: незавершений урок видно на головному екрані ──────────────
  //
  // Цей шлях у прогоні не траплявся жодного разу: картка показується
  // лише коли чернетка є, а в наскрізному тесті уроки доходять до кінця.
  // Перевіряємо окремо — разом із тим, що пройдений день її НЕ викликає.
  // Саме перейти на головну: після завершення дня на екрані ще урок,
  // і render() перемальовував би його, а не маршрут.
  await b.eval(`(() => {
    const s = window.__SIA__.state;
    s.draft = { day: 4, route: s.activeRoute, step: 11, savedAt: Date.now(),
                transcript: { text: 'I got through it.' } };
    window.__SIA__.go('#/route');
  })()`);
  await waitFor(`location.hash === '#/route'`, { label: 'головний екран' });
  const withDraft = await b.eval(text());
  check('A9: головна пропонує продовжити незавершений день',
    has(withDraft, 'Продовжити день 4') && has(withDraft, 'лишився посередині'));
  check('A9: і дає вийти з чернетки', has(withDraft, 'Почати цей день заново'));
  check('A9: відповідь людини на головну НЕ виводиться',
    !has(withDraft, 'I got through it'));

  await b.eval(`(() => {
    const s = window.__SIA__.state;
    s.draft = { day: 3, route: s.activeRoute, step: 11, savedAt: Date.now() };
    window.__SIA__.go('#/route');
    window.__SIA__.render();
  })()`);
  await waitFor(`location.hash === '#/route'`, { label: 'головний екран' });
  check('A9: про вже пройдений день картка мовчить',
    !has(await b.eval(text()), 'Продовжити день 3'));

  // Повертаємо екран на місце: прогін далі перевіряє фінал дня 3, і
  // моя перевірка не має права зсувати те, що йде після неї.
  await b.eval(`(() => { delete window.__SIA__.state.draft; window.__SIA__.go('#/lesson/3'); })()`);
  await waitFor(`location.hash === '#/lesson/3'`, { label: 'повернення у фінал дня 3' });
  check('д3: трофей — речення користувача', await b.eval(`!!document.querySelector('.trophy__text')`));
  check('д3: метрика не виглядає як оцінка', !/\b\d\s*\/\s*3\b/.test(d3done));
  check('д3: кнопка веде на день 4', has(d3done, 'Далі: день 4'));
  await b.shot(SHOTS + '33-day3-complete.png', { full: true });

  /* ═══════════════════════════════════════════
     ДЕНЬ 4 — розповідь про минуле
     ═══════════════════════════════════════════ */
  await b.eval(clickText('Далі: день 4')); await wait(500);
  check('день 4 відкрився', await b.eval(`window.__SIA__.lesson.day === 4`));
  const d4intro = await b.eval(text());
  // Раніше тут поверталася збережена фраза готовим текстом. Тепер на
  // вступі стоїть пригадування: спершу українське значення, англійська
  // — лише після спроби. Читання готового тексту не є пригадуванням.
  check('д4: на вступі є що згадати',
    has(d4intro, 'Згадай фразу') || has(d4intro, 'Повертається з дня'));
  check('д4: тема — те, що вже позаду', has(d4intro, 'вже позаду'));
  await b.shot(SHOTS + '35-day4-intro.png', { full: true });

  await b.eval(clickText('Почати')); await wait(250);
  check('д4: запитання про пройдене', has(await b.eval(text()), 'вже пройшов'));
  await b.eval(clickText('Далі')); await wait(250);
  const d4uk = await b.eval(text());
  check('д4: уривок Ісаї 43:2 звірений', has(d4uk, 'Коли переходитимеш через води'));
  check('д4: звірка схована під «Звідки цей текст»', has(d4uk, 'Звідки цей текст') && !has(d4uk, 'wordproject'));
  await b.eval(openDetails()); await wait(150);
  check('д4: три джерела звірки під спойлером',
    has(await b.eval(text()), 'wordproject') && has(await b.eval(text()), 'only.bible'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д4: BSB', has(await b.eval(text()), 'pass through the waters'));
  await b.eval(clickText('Далі')); await wait(250);
  const d4ctx = await b.eval(text());
  check('д4: контекст пояснює «коли», а не «якщо»', has(d4ctx, 'а не «якщо»'));
  check('д4: застереження про те, що води не уникнути', has(d4ctx, 'не обіцяно'));
  await b.shot(SHOTS + '36-day4-context.png', { full: true });

  await walkOpenDay(4, {
    shotPrefix: '37-day4',
    expectCorrection: 'didn\'t have',
    expectInProof: ['hard time', 'better'],
    nextLabel: 'Далі: день 5',
  });

  /* ═══════════════════════════════════════════
     ДЕНЬ 5 — обіцянка на майбутнє
     ═══════════════════════════════════════════ */
  await b.eval(clickText('Далі: день 5')); await wait(500);
  check('день 5 відкрився', await b.eval(`window.__SIA__.lesson.day === 5`));
  await b.eval(clickText('Почати')); await wait(250);
  check('д5: запитання про дію цього тижня', has(await b.eval(text()), 'якби не боявся'));
  await b.eval(clickText('Далі')); await wait(250);
  check('д5: уривок Ісаї 41:10 звірений', has(await b.eval(text()), 'Зміцню Я тебе'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д5: BSB', has(await b.eval(text()), 'I will strengthen you'));
  await b.eval(clickText('Далі')); await wait(250);
  check('д5: контекст про мужність, а не безстрашність',
    has(await b.eval(text()), 'не відсутність страху'));
  await b.eval(clickText('Далі')); await wait(250);
  check('д5: конструкція even if', has(await b.eval(text()), 'Even if'));
  await b.eval(clickText('Далі')); await wait(250);
  check('д5: приклад відповіді', has(await b.eval(text()), "I'll figure it out"));
  await b.eval(clickText('Я готовий відповідати')); await wait(250);
  await b.eval(clickText('Згоден, далі')); await wait(350);
  check('д5: підказка просить почати з I will', has(await b.eval(text()), 'I will'));
  await b.shot(SHOTS + '38-day5-record.png', { full: true });

  await recordInto('.mic', 2200);
  await b.eval(clickText('Надіслати на розбір'));
  await analysisReady(); await wait(250);
  check('д5: демо-текст саме для дня 5',
    (await b.eval(`window.__SIA__.lesson.transcript.text`)).includes('will to call'));
  await b.eval(clickText('Так, далі')); await wait(350);
  const d5fix = await b.eval(text());
  check('д5: спіймано «will to call»', has(d5fix, 'will call'));
  await b.shot(SHOTS + '39-day5-corrections.png', { full: true });
  await b.eval(clickText('Показати природнішу версію')); await wait(350);
  const d5used = await b.eval(`JSON.stringify(window.__SIA__.lesson.analysis.usedTargets)`);
  check('д5: зараховано дві конструкції з трьох', d5used.includes('iwill') && d5used.includes('figureout'), d5used);
  check('д5: не зараховано ту, що не звучала', !d5used.includes('evenif'));
  await b.shot(SHOTS + '40-day5-improved.png', { full: true });
  await b.eval(clickText('Далі')); await wait(300);
  await b.eval(clickText('Зберегти цю фразу')); await wait(500);
  const d5done = await b.eval(text());
  check('д5: урок завершено', has(d5done, 'День 5 — пройдено'));
  check('д5: кнопка веде на день 6', has(d5done, 'Далі: день 6'));
  await b.shot(SHOTS + '41-day5-complete.png', { full: true });

  /* ═══════════════════════════════════════════
     ДЕНЬ 6 — сказати іншій людині
     ═══════════════════════════════════════════ */
  await b.eval(clickText('Далі: день 6')); await wait(500);
  check('день 6 відкрився', await b.eval(`window.__SIA__.lesson.day === 6`));
  await b.eval(clickText('Почати')); await wait(250);
  check('д6: запитання про те, що носиш сам', has(await b.eval(text()), 'ніхто не просив нести'));
  await b.eval(clickText('Далі')); await wait(250);
  check('д6: уривок 1 Петра 5:7 звірений', has(await b.eval(text()), 'всю вашу журбу'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д6: BSB', has(await b.eval(text()), 'Cast all your anxiety'));
  await b.eval(clickText('Далі')); await wait(250);
  check('д6: контекст пояснює різкість «cast»', has(await b.eval(text()), 'жбурнути'));
  await b.shot(SHOTS + '42-day6-context.png', { full: true });

  await walkOpenDay(6, {
    shotPrefix: '43-day6',
    expectCorrection: "doesn't",
    expectInProof: ['carrying this alone', 'tell her'],
    nextLabel: 'Далі: день 7',
    expectUsed: ['careabout'],
    expectUnused: ['carrying', 'nothaveto'],
  });

  /* ═══════════════════════════════════════════
     ДЕНЬ 7 — монолог і порівняння
     ═══════════════════════════════════════════ */
  await b.eval(clickText('Далі: день 7')); await wait(500);
  check('день 7 відкрився', await b.eval(`window.__SIA__.lesson.day === 7`));
  const d7intro = await b.eval(text());
  check('д7: це монолог, найдовша відповідь', has(d7intro, 'Монолог 60–90 секунд'));
  check('д7: обіцяє порівняння з днем 3', has(d7intro, 'Порівняння з твоєю відповіддю в день 3'));
  await b.shot(SHOTS + '44-day7-intro.png', { full: true });

  await b.eval(clickText('Почати')); await wait(250);
  check('д7: запитання про тиждень і про завтра', has(await b.eval(text()), 'тиждень тому'));
  await b.eval(clickText('Далі')); await wait(250);
  const d7uk = await b.eval(text());
  check('д7: Псалом звірений', has(d7uk, 'Господь моє світло й спасіння моє'));
  check('д7: показані ОБИДВА номери псалма', has(d7uk, 'Псалом 27 (26)'));
  check('д7: нумерацію не пояснюють словами', !has(d7uk, 'нумерац') && !has(d7uk, 'виданн'));
  await b.shot(SHOTS + '45-day7-scripture.png', { full: true });
  await b.eval(clickText('Тепер англійською')); await wait(250);
  const d7en = await b.eval(text());
  check('д7: BSB Psalm 27', has(d7en, 'my light and my salvation'));
  check('д7: англійське посилання — Psalm 27', has(d7en, 'Psalm 27:1, 3'));
  await b.eval(clickText('Далі')); await wait(250);
  check('д7: контекст про «боюся, але стою»', has(await b.eval(text()), 'боюся, але стою'));

  await walkOpenDay(7, {
    shotPrefix: '46-day7',
    expectCorrection: "couldn't",
    expectInProof: ['A week ago', 'Now I can', 'still working on it'],
    nextLabel: 'До підсумків маршруту',
    expectUsed: ['weekago', 'nowican', 'stillworking'],
    checkBottomReachable: true,
  });

  const d7done = await b.eval(text());
  check('д7: є блок порівняння «День 3 → День 7»', has(d7done, 'День 3 → День 7'));
  check('д7: показані секунди обох днів', has(d7done, 'секунд у день 3') && has(d7done, 'секунд сьогодні'));
  check('д7: є пара речень день 3 ↔ сьогодні',
    await b.eval(`document.querySelectorAll('.thought--original').length >= 1 && document.querySelectorAll('.thought--improved').length >= 1`));
  check('д7: маршрут позначено пройденим повністю', has(d7done, 'Маршрут пройдено повністю'));
  check('д7: усі 7 крапок маршруту засвічені',
    await b.eval(`document.querySelectorAll('.route-dots i.on').length === 7`));
  await b.shot(SHOTS + '47-day7-comparison.png', { full: true });

  /* ═══════════ Маршрут після семи днів ═══════════ */
  await b.eval(clickText('До підсумків маршруту')); await wait(450);
  const routeAfter = await b.eval(text());
  check('усі сім днів позначені пройденими',
    await b.eval(`document.querySelectorAll('.day.is-done').length === 7`));
  check('головна показує стан «маршрут пройдено»', has(routeAfter, 'Маршрут пройдено'));
  check('показано сумарний час мовлення', has(routeAfter, 'Разом ти говорив англійською'));
  check('пройдений день можна відкрити знову',
    await b.eval(`[...document.querySelectorAll('.day')].filter(d => !d.disabled).length === 7`));
  await b.shot(SHOTS + '48-route-complete.png', { full: true });

  /* ═══════════ Перезавантаження ═══════════ */
  await b.goto(URL_BASE); await wait(600);
  const afterReload = await b.eval(text());
  check('після перезавантаження — маршрут, а не лендинг',
    has(afterReload, 'Маршрут пройдено') || has(afterReload, 'Твій маршрут на 7 днів'));
  check('стан завершеного маршруту пережив перезавантаження', has(afterReload, 'Маршрут пройдено'));
  check('прогрес семи днів пережив перезавантаження',
    await b.eval(`window.__SIA__.state.completedDays.length === 7`));
  check('ім\'я збережено', has(afterReload, 'Олег'));

  /* ═══════════ Прогрес ═══════════ */
  await b.eval(clickText('Мій прогрес')); await wait(400);
  const prog = await b.eval(text());
  check('екран прогресу', has(prog, 'із семи днів пройдено'));
  check('прогрес рахує сім днів', has(prog, '7'));
  check('збережені фрази на місці', has(prog, 'Збережені фрази') && !has(prog, 'Поки що порожньо'));
  check('чесно про базу порівняння', has(prog, 'днем 3 і днем 7'));
  await b.shot(SHOTS + '50-progress.png', { full: true });

  /* ═══════════ Кризовий сценарій ═══════════ */
  await b.eval(`location.hash='#/lesson/3'`); await wait(400);
  await b.eval(`window.__SIA__.lesson.step = 7; window.__SIA__.render();`); await wait(250);
  await b.eval(clickText('Не хочу записувати голос')); await wait(300);
  await b.eval(`(() => { const t=document.querySelector('textarea.field'); t.value='I want to kill myself, nothing helps'; t.dispatchEvent(new Event('input',{bubbles:true})); })()`);
  await b.eval(clickText('Надіслати на розбір'));
  await waitFor(`window.__SIA__.lesson.crisis === true`, { label: 'кризовий екран' });
  await wait(250);
  const crisisTxt = await b.eval(text());
  check('кризовий екран спрацював', has(crisisTxt, 'Зупинімося на хвилину'));
  check('є контакти допомоги', has(crisisTxt, '988'));
  check('номер клікабельний', await b.eval(`!!document.querySelector('a[href^="tel:"]')`));
  check('прямо сказано, що це не служба допомоги', has(crisisTxt, 'не служба допомоги'));
  check('AI-розбір НЕ запускався', await b.eval('window.__SIA__.lesson.analysis === null'));
  await b.shot(SHOTS + '51-crisis.png', { full: true });

  /* ═══════════ Текстовий шлях ═══════════ */
  await b.eval(`window.__SIA__.lesson.crisis=false; window.__SIA__.lesson.step=8; window.__SIA__.lesson.textMode=true; window.__SIA__.render();`);
  await wait(300);
  await b.eval(`(() => { const t=document.querySelector('textarea.field'); t.value="This week I very worry about my documents. I not know what will be and I can't stop to think about it in the night."; t.dispatchEvent(new Event('input',{bubbles:true})); })()`);
  await b.shot(SHOTS + '52-text-path.png', { full: true });
  await b.eval(clickText('Надіслати на розбір'));
  await analysisReady(); await wait(250);
  const txtTr = await b.eval(text());
  check('текстовий шлях доходить до транскрипції', has(txtTr, 'Що почув застосунок'));
  check('текстовий шлях НЕ видається за розпізнавання', has(txtTr, 'рівно той текст, який ви написали'));
  check('використано САМЕ текст користувача',
    (await b.eval('window.__SIA__.lesson.transcript.text')).includes('documents'));
  await b.eval(clickText('Так, далі')); await wait(350);
  const myImproved = await b.eval('window.__SIA__.lesson.analysis.improved');
  check('розбір працює на власному тексті',
    myImproved.includes("I'm really worried") && myImproved.includes('stop thinking'), myImproved.slice(0, 70) + '…');

  /* ═══════════════════════════════════════════
     ДРУГИЙ МАРШРУТ — «Далеко від дому»
     Фінал сьомого дня має бути дверима, а не глухим кутом. І перехід
     не сміє коштувати людині прогресу першого маршруту.
     ═══════════════════════════════════════════ */
  // Блок стоїть у кінці прогону, тож спершу повертаємося на головну
  // маршруту — до цього моменту застосунок міг лишитися на іншому екрані.
  await b.eval(`location.hash = '#/route'`); await wait(500);
  const routeHome = await b.eval(text());
  check('після фіналу інші теми на мапі відкриті',
    has(routeHome, 'Далеко від дому')
    && await b.eval(`document.querySelectorAll('.isle.is-locked').length === 0`));
  check('пройдена тема має щонайменше одну зірку',
    await b.eval(`document.querySelector('.isle.is-here .isle__stars').textContent.includes('★')`));
  check('двері з\'являються ЛИШЕ після завершення',
    await b.eval(`window.__SIA__.state.completedDays.length === 7`));

  // Перемикання теми тепер іде через віконце зупинки, а не через список.
  await b.eval(`[...document.querySelectorAll('.isle')]
    .find(x => x.textContent.includes('Далеко від дому')).click()`); await wait(300);
  await b.eval(clickText('Перейти до цієї теми')); await wait(500);
  const r2 = await b.eval(text());
  check('маршрут перемкнувся', await b.eval(`window.__SIA__.state.activeRoute === 'alone-7'`));
  check('другий маршрут має власну обіцянку', has(r2, 'найважче в житті тут'));
  check('прогрес другого маршруту порожній',
    await b.eval(`(window.__SIA__.state.completedDays || []).length === 0`));
  check('прогрес ПЕРШОГО маршруту не втрачено',
    await b.eval(`(window.__SIA__.state.byRoute['fear-7'].completedDays || []).length === 7`));
  check('написані дні доступні, ненаписані — ні',
    await b.eval(`[...document.querySelectorAll('.day')].filter(d => !d.disabled).length === 1`));
  check('усі сім днів другого маршруту написані — жодного «готується»', !has(r2, 'Ще готується'));
  check('усі 7 днів другого маршруту в списку', [1,2,3,4,5,6,7].every(n => has(r2, 'День ' + n)));
  await b.shot(SHOTS + '70-route2-home.png', { full: true });

  await b.eval(clickSel('.day.is-active')); await wait(450);
  check('день 1 другого маршруту відкрився', await b.eval(`window.__SIA__.lesson.day === 1`));
  check('це урок саме другого маршруту', has(await b.eval(text()), 'Ти тут не сам'));
  await b.eval(clickText('Почати')); await wait(250);
  await b.eval(clickText('Далі')); await wait(250);
  const r2uk = await b.eval(text());
  check('уривок Євреїв 13 звірений', has(r2uk, 'Я тебе не покину'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('BSB Hebrews 13', has(await b.eval(text()), 'Never will I leave you'));
  await b.shot(SHOTS + '71-route2-day1-scripture.png', { full: true });

  await b.eval(clickText('Далі')); await wait(250);   // англійська → контекст
  await b.eval(clickText('Далі')); await wait(250);   // контекст → фрази
  await b.eval(clickText('Далі')); await wait(250);   // фрази → згода
  await b.eval(clickText('Згоден, далі')); await wait(350);
  check('д1/м2: екран повторення за диктором', has(await b.eval(text()), 'Фраза 1 з 3'));
  await recordInto('.mic', 1600);
  check('д1/м2: фразу записано',
    await b.eval(`Object.keys(window.__SIA__.lesson.shadowRec).length === 1`));
  await b.shot(SHOTS + '72-route2-day1-shadow.png', { full: true });

  // Дні 2–5 другого маршруту — прохід поспіль, як робитиме людина.
  // Найважливіше тут день 3: з нього рахується прогрес і з ним потім
  // порівнюється сьомий.
  for (let i = 2; i <= 3; i++) {
    await b.eval(clickText('Наступна фраза')); await wait(350);
    await recordInto('.mic', 1400);
  }
  await b.eval(clickText('Завершити')); await wait(600);
  check('д1/м2: урок завершено', has(await b.eval(text()), 'День 1 — пройдено'));

  await b.eval(`location.hash = '#/route'`); await wait(450);
  await b.eval(clickSel('.day.is-active')); await wait(450);
  check('д2/м2: відкрився день 2', await b.eval(`window.__SIA__.lesson.day === 2`));
  await b.eval(clickText('Почати')); await wait(250);
  await b.eval(clickText('Далі')); await wait(250);
  check('д2/м2: Псалом 67 (68) звірений', has(await b.eval(text()), 'Бог самітних уводить до дому'));
  check('д2/м2: показані обидві нумерації', has(await b.eval(text()), '68 (67)'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д2/м2: BSB Psalm 68', has(await b.eval(text()), 'God settles the lonely'));
  await b.shot(SHOTS + '73-route2-day2-scripture.png', { full: true });
  await b.eval(clickText('Далі')); await wait(250);   // англійська → контекст
  await b.eval(clickText('Далі')); await wait(250);   // контекст → фрази
  await b.eval(clickText('Далі')); await wait(250);   // фрази → рамка
  const tpl = await b.eval(text());
  // Перевіряємо саме екран рамки, а не наявність фрази: «The hardest part
  // is» стоїть і на екрані конструкцій, тож м'яка перевірка мовчки
  // пропускала помилку в кількості кроків.
  check('д2/м2: екран рамки', has(tpl, 'Збери') && has(tpl, 'Твоє речення'));
  check('д2/м2: варіанти для обох слотів намальовані',
    await b.eval(`document.querySelectorAll('.chip').length >= 8`));
  await b.shot(SHOTS + '74-route2-day2-template.png', { full: true });

  await b.eval(clickText('eating alone', '.chip')); await wait(250);
  await b.eval(clickText('calling home', '.chip')); await wait(250);
  check('д2/м2: речення зібралося',
    has(await b.eval(text()), 'The hardest part is eating alone. What helps is calling home.'));
  await b.eval(clickText('Це моє речення')); await wait(300);
  await b.eval(clickText('Згоден, далі')); await wait(350);
  await recordInto('.mic', 2000);
  await b.eval(clickText('Надіслати на розбір'));
  await analysisReady(); await wait(250);
  check('д2/м2: демо-текст саме другого маршруту',
    (await b.eval(`window.__SIA__.lesson.transcript.text`)).includes('The hardest part is eat alone'));
  await b.eval(clickText('Так, далі')); await wait(350);
  check('д2/м2: спіймано «is eat»', has(await b.eval(text()), 'part is eating'));
  await b.eval(clickText('Показати природнішу версію')); await wait(350);
  await b.eval(clickText('Далі')); await wait(300);
  await b.eval(clickText('Зберегти цю фразу')); await wait(500);
  check('д2/м2: урок завершено', has(await b.eval(text()), 'День 2 — пройдено'));

  /* ───────── День 3 другого маршруту: звідси рахується прогрес ───────── */
  await b.eval(clickText('Далі: день 3')); await wait(500);
  check('д3/м2: день 3 відкрився', await b.eval(`window.__SIA__.lesson.day === 3`));
  await b.eval(clickText('Почати')); await wait(250);
  check('д3/м2: запитання про те, за ким сумуєш', has(await b.eval(text()), 'сумуєш'));
  await b.eval(clickText('Далі')); await wait(250);
  const a3uk = await b.eval(text());
  check('д3/м2: Псалом звірений', has(a3uk, 'Як лине той олень'));
  // Найважчий випадок: різні видання Огієнка дають цьому рядку ще й різні
  // номери ВІРШІВ. На екрані показуємо обидва номери ПСАЛМА і більше нічого —
  // пояснення тут нікому не потрібні.
  check('д3/м2: показані обидві нумерації', has(a3uk, 'Псалом 42 (41):1, 3–4'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д3/м2: BSB Psalm 42', has(await b.eval(text()), 'As the deer pants'));
  await b.shot(SHOTS + '75-route2-day3-scripture.png', { full: true });
  await b.eval(clickText('Далі')); await wait(250);
  await walkOpenDay(3, {
    shotPrefix: '76-route2-day3',
    expectCorrection: 'really miss',
    expectInProof: ['used to talk', 'knows me'],
    nextLabel: 'Далі: день 4',
    expectUsed: ['weusedto'],
    expectUnused: ['ireallymiss'],
  });
  const secs3 = await b.eval(`window.__SIA__.state.lessons['3'].speechMs`);
  check('д3/м2: тривалість мовлення записана саме в цьому маршруті', secs3 > 0, `${secs3} мс`);

  /* ───────── День 4 ───────── */
  await b.eval(clickText('Далі: день 4')); await wait(500);
  await b.eval(clickText('Почати')); await wait(250);
  check('д4/м2: запитання про перший раз', has(await b.eval(text()), 'вперше відчув'));
  await b.eval(clickText('Далі')); await wait(250);
  check('д4/м2: Вихід 2:22 звірений', has(await b.eval(text()), 'приходьком у чужому краї'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д4/м2: BSB Exodus 2', has(await b.eval(text()), 'a foreigner in a foreign land'));
  await b.eval(clickText('Далі')); await wait(250);
  await walkOpenDay(4, {
    shotPrefix: '77-route2-day4',
    expectCorrection: "didn't know",
    expectInProof: ['I went to a party', 'everybody laughed'],
    nextLabel: 'Далі: день 5',
    expectUsed: ['firsttime'],
  });

  /* ───────── День 5 ───────── */
  await b.eval(clickText('Далі: день 5')); await wait(500);
  await b.eval(clickText('Почати')); await wait(250);
  await b.eval(clickText('Далі')); await wait(250);
  check('д5/м2: Екклезіяста 4 звірений', has(await b.eval(text()), 'Краще двом, як одному'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д5/м2: BSB Ecclesiastes 4', has(await b.eval(text()), 'Two are better than one'));
  await b.eval(clickText('Далі')); await wait(250);
  await walkOpenDay(5, {
    shotPrefix: '78-route2-day5',
    expectCorrection: 'will ask',
    expectInProof: ['There is a man', 'could have lunch'],
    nextLabel: 'Далі: день 6',
    expectUsed: ['maybewecould', 'itsawkward'],
  });

  /* ───────── День 6: сказати це іншому ───────── */
  await b.eval(clickText('Далі: день 6')); await wait(500);
  await b.eval(clickText('Почати')); await wait(250);
  check('д6/м2: адресат — інша людина', has(await b.eval(text()), 'приїхала сюди місяць тому'));
  await b.eval(clickText('Далі')); await wait(250);
  check('д6/м2: Левит 19 звірений', has(await b.eval(text()), 'не будете гнобити його'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д6/м2: BSB Leviticus 19', has(await b.eval(text()), 'When a foreigner resides with you'));
  await b.eval(clickText('Далі')); await wait(250);
  check('д6/м2: контекст про пам\'ять, а не про доброту', has(await b.eval(text()), 'пам'));
  await walkOpenDay(6, {
    shotPrefix: '79-route2-day6',
    expectCorrection: 'tell me',
    expectInProof: ['When I came here', 'It takes time'],
    nextLabel: 'Далі: день 7',
    // Найважливіша перевірка дня: у сирому тексті сказано «you can say me»,
    // «it need time» і «I know how is it». Це помилкові форми всіх трьох
    // цілей — жодна не сміє зарахуватися. Метрика, яка хвалить за несказане,
    // гірша за відсутність метрики.
    expectUnused: ['iknowhow', 'ittakestime', 'youcantell'],
  });
  check('д6/м2: екран чесно каже, що жодна конструкція не прозвучала',
    has(await b.eval(text()), 'жодна з трьох не прозвучала'));

  /* ───────── День 7: монолог і порівняння з днем 3 ───────── */
  await b.eval(clickText('Далі: день 7')); await wait(500);
  const a7intro = await b.eval(text());
  check('д7/м2: це монолог', has(a7intro, 'півтори хвилини') || has(a7intro, 'Монолог'));
  await b.eval(clickText('Почати')); await wait(250);
  check('д7/м2: запитання про дім', has(await b.eval(text()), 'тепер дім'));
  await b.eval(clickText('Далі')); await wait(250);
  check('д7/м2: Євреїв 11 звірений', has(await b.eval(text()), 'не одержавши обітниць'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д7/м2: BSB Hebrews 11', has(await b.eval(text()), 'died in faith'));
  await b.shot(SHOTS + '80-route2-day7-scripture.png', { full: true });
  await b.eval(clickText('Далі')); await wait(250);
  await walkOpenDay(7, {
    shotPrefix: '81-route2-day7',
    expectCorrection: 'happened',
    expectInProof: ["mother's kitchen", "I'm still learning"],
    nextLabel: 'До підсумків маршруту',
    expectUsed: ['aweekago', 'homeisnow', 'stilllearning'],
    checkBottomReachable: true,
  });

  const a7done = await b.eval(text());
  check('д7/м2: є блок порівняння «День 3 → День 7»', has(a7done, 'День 3 → День 7'));
  check('д7/м2: порівняння взяло дані ДРУГОГО маршруту, а не першого',
    !has(a7done, 'Дані дня 3 не знайдені'));
  check('д7/м2: показані секунди обох днів',
    has(a7done, 'секунд у день 3') && has(a7done, 'секунд сьогодні'));
  check('д7/м2: маршрут пройдено повністю', has(a7done, 'Маршрут пройдено повністю'));
  check('д7/м2: усі 7 крапок засвічені',
    await b.eval(`document.querySelectorAll('.route-dots i.on').length === 7`));
  await b.shot(SHOTS + '82-route2-day7-comparison.png', { full: true });

  await b.eval(clickText('До підсумків маршруту')); await wait(450);
  check('обидва маршрути пройдені й це видно',
    await b.eval(`window.__SIA__.state.byRoute['fear-7'].completedDays.length === 7
      && window.__SIA__.state.byRoute['alone-7'].completedDays.length === 7`));
  const bothDone = await b.eval(text());
  // Непройдені теми ще є, тож двері мусять лишатися дверима.
  check('після двох тем на мапі видно наступні, ще не пройдені',
    ['Хто я, коли всі попереду', 'Помітити, що вже є', 'Те, що я роблю']
      .every(t => has(bothDone, t)));
  check('пройдені теми на мапі позначені як пройдені',
    await b.eval(`document.querySelectorAll('.isle.is-done').length === 2`));
  check('у пройдених тем є зірки',
    await b.eval(`[...document.querySelectorAll('.isle.is-done .isle__stars')]
      .every(e => e.textContent.includes('★'))`));
  await b.shot(SHOTS + '83-route2-complete.png', { full: true });

  // Повернення до першого маршруту не мусить нічого стерти. Перемикаємося
  // так само, як людина, — карткою теми, а не викликом зсередини.
  await switchRoute(b, 'Не бійся говорити');
  check('повернення в перший маршрут зберігає його прогрес',
    await b.eval(`window.__SIA__.state.completedDays.length === 7
      && window.__SIA__.state.activeRoute === 'fear-7'`));
  await switchRoute(b, 'Далеко від дому');
  check('і прогрес другого теж на місці',
    await b.eval(`window.__SIA__.state.completedDays.length === 7
      && window.__SIA__.state.activeRoute === 'alone-7'`));

  /* ═══════════════════════════════════════════
     ТРЕТІЙ МАРШРУТ — «Хто я, коли всі попереду»
     Проходимо дні 1–3 поспіль (повторення, рамка з ВЛАСНИМИ id слотів,
     перша відкрита відповідь), далі показовим режимом відкриваємо день 7
     і перевіряємо картку порівняння — день 3 до неї вже записаний.
     ═══════════════════════════════════════════ */
  await switchRoute(b, 'Хто я, коли всі попереду');
  const r3 = await b.eval(text());
  check('третій маршрут відкрився',
    await b.eval(`window.__SIA__.state.activeRoute === 'compare-7'`));
  check('третій маршрут має власну обіцянку', has(r3, 'у чому ніхто не зізнається'));
  check('прогрес третього порожній',
    await b.eval(`(window.__SIA__.state.completedDays || []).length === 0`));
  check('прогрес двох попередніх не втрачено',
    await b.eval(`window.__SIA__.state.byRoute['fear-7'].completedDays.length === 7
      && window.__SIA__.state.byRoute['alone-7'].completedDays.length === 7`));
  check('усі сім днів написані — жодного «готується»', !has(r3, 'Ще готується'));
  await b.shot(SHOTS + '84-route3-home.png', { full: true });

  await b.eval(clickSel('.day.is-active')); await wait(450);
  check('д1/м3: день 1 відкрився', await b.eval(`window.__SIA__.lesson.day === 1`));
  check('д1/м3: це урок саме третього маршруту', has(await b.eval(text()), 'Міряти себе собою'));
  await b.eval(clickText('Почати')); await wait(250);
  await b.eval(clickText('Далі')); await wait(250);
  check('д1/м3: 2 Коринтян 10 звірено', has(await b.eval(text()), 'міряють собою'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д1/м3: BSB 2 Corinthians 10', has(await b.eval(text()), 'measure themselves by themselves'));
  await b.shot(SHOTS + '85-route3-day1-scripture.png', { full: true });
  for (const label of ['Далі', 'Далі', 'Далі']) { await b.eval(clickText(label)); await wait(250); }
  await b.eval(clickText('Згоден, далі')); await wait(350);
  check('д1/м3: екран повторення', has(await b.eval(text()), 'Фраза 1 з 3'));
  await recordInto('.mic', 1500);
  for (let i = 2; i <= 3; i++) {
    await b.eval(clickText('Наступна фраза')); await wait(350);
    await recordInto('.mic', 1300);
  }
  await b.eval(clickText('Завершити')); await wait(600);
  check('д1/м3: урок завершено', has(await b.eval(text()), 'День 1 — пройдено'));

  await b.eval(clickText('Далі: день 2')); await wait(500);
  for (const label of ['Почати', 'Далі', 'Тепер англійською', 'Далі', 'Далі', 'Далі']) {
    await b.eval(clickText(label)); await wait(250);
  }
  const tpl3 = await b.eval(text());
  check('д2/м3: екран рамки', has(tpl3, 'Збери') && has(tpl3, 'Твоє речення'));
  // Слоти цього маршруту звуться feeling/trigger — не так, як у двох
  // попередніх. Саме на жорстко вписаних назвах слотів ми вже горіли.
  check('д2/м3: варіанти обох слотів намальовані',
    await b.eval(`document.querySelectorAll('.chip').length >= 8`));
  await b.eval(clickText('behind', '.chip')); await wait(250);
  await b.eval(clickText('people who started later', '.chip')); await wait(250);
  check('д2/м3: речення зібралося',
    has(await b.eval(text()), 'I feel behind when I see people who started later.'));
  await b.shot(SHOTS + '86-route3-day2-template.png', { full: true });
  await b.eval(clickText('Це моє речення')); await wait(300);
  await b.eval(clickText('Згоден, далі')); await wait(350);
  await recordInto('.mic', 2000);
  await b.eval(clickText('Надіслати на розбір'));
  await analysisReady(); await wait(250);
  check('д2/м3: демо-текст саме третього маршруту',
    (await b.eval(`window.__SIA__.lesson.transcript.text`)).includes('I feel myself small'));
  await b.eval(clickText('Так, далі')); await wait(350);
  // Перевіряємо правку з тих трьох, що реально показані: їх максимум три,
  // і «I jealous» у цьому тексті не проходить у трійку за вагою.
  check('д2/м3: спіймано «I feel myself»', has(await b.eval(text()), 'I feel'));
  check('д2/м3: спіймано «looks like easy»', has(await b.eval(text()), 'looks easy'));
  await b.eval(clickText('Показати природнішу версію')); await wait(350);
  await b.eval(clickText('Далі')); await wait(300);
  await b.eval(clickText('Зберегти цю фразу')); await wait(500);
  check('д2/м3: урок завершено', has(await b.eval(text()), 'День 2 — пройдено'));

  await b.eval(clickText('Далі: день 3')); await wait(500);
  await b.eval(clickText('Почати')); await wait(250);
  check('д3/м3: питання про те, з ким порівнюєш', has(await b.eval(text()), 'порівнюєш'));
  await b.eval(clickText('Далі')); await wait(250);
  check('д3/м3: Галатів 6 звірено', has(await b.eval(text()), 'досліджує діло своє'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д3/м3: BSB Galatians 6', has(await b.eval(text()), 'test his own work'));
  await b.eval(clickText('Далі')); await wait(250);
  await walkOpenDay(3, {
    shotPrefix: '87-route3-day3',
    expectCorrection: 'better at',
    expectInProof: ['compare myself to', 'keep thinking', 'it bothers me'],
    nextLabel: 'Далі: день 4',
    // У сирому тексті сказано «compare me», «better in», «keep to think»,
    // «this is bother me» — помилкові форми ВСІХ трьох цілей дня. Жодна
    // не сміє зарахуватися: правильна форма з'явилася тільки після правки.
    expectUnused: ['betterat', 'keepthinking', 'bothersme'],
  });
  const cmpSecs3 = await b.eval(`window.__SIA__.state.lessons['3'].speechMs`);
  check('д3/м3: тривалість записана в цьому маршруті', cmpSecs3 > 0, `${cmpSecs3} мс`);

  // Показовий режим, щоб дійти до фіналу без решти днів: картка порівняння
  // мусить узяти день 3 саме цього маршруту.
  await b.eval(`location.hash='#/settings'`); await wait(400);
  await b.eval(clickText('Відкрити всі готові дні')); await wait(400);
  await b.eval(`location.hash='#/route'`); await wait(450);
  await b.eval(`location.hash='#/lesson/7'`); await wait(500);
  check('д7/м3: день 7 відкрився', await b.eval(`window.__SIA__.lesson.day === 7`));
  const c7intro = await b.eval(text());
  check('д7/м3: це монолог на півтори хвилини', has(c7intro, 'півтори хвилини'));
  check('д7/м3: обіцяє порівняння з днем 3', has(c7intro, 'день 3'));
  await b.eval(clickText('Почати')); await wait(250);
  await b.eval(clickText('Далі')); await wait(250);
  check('д7/м3: Псалом 138 (139) звірено', has(await b.eval(text()), 'виткав мене в утробі'));
  check('д7/м3: показані обидві нумерації', has(await b.eval(text()), '139 (138)'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д7/м3: BSB Psalm 139', has(await b.eval(text()), 'knit me together'));
  await b.shot(SHOTS + '88-route3-day7-scripture.png', { full: true });
  await b.eval(clickText('Далі')); await wait(250);
  await walkOpenDay(7, {
    shotPrefix: '89-route3-day7',
    expectCorrection: 'used to think',
    expectInProof: ['compare myself to', 'my own path'],
    // Дні 4–6 пропущені показовим режимом, тож кнопка веде не «до
    // підсумків», а назад до першого пропущеного дня. Це і є чесна
    // поведінка: маршрут не пройдено, і застосунок не вдає протилежне.
    nextLabel: 'Далі: день 4',
    expectUsed: ['whenistarted', 'ownpath'],
    // У сирому тексті сказано «I used to thought» — помилкова форма.
    // Правильна з'являється лише після правки, тож зараховувати її не
    // можна: метрика рахується по тому, що людина сказала, а не по тому,
    // що з цього зробив розбір.
    expectUnused: ['usedtothink'],
    checkBottomReachable: true,
  });
  const c7done = await b.eval(text());
  check('д7/м3: є блок порівняння «День 3 → День 7»', has(c7done, 'День 3 → День 7'));
  check('д7/м3: порівняння взяло дані ТРЕТЬОГО маршруту',
    !has(c7done, 'Дані дня 3 не знайдені'));
  // Показовий режим дозволив перестрибнути дні 4–6, тож маршрут НЕ
  // пройдено — і екран не сміє стверджувати протилежне поруч із чотирма
  // засвіченими крапками з семи.
  check('д7/м3: пропущені дні не видаються за пройдені',
    !has(c7done, 'Маршрут пройдено повністю'));
  check('д7/м3: показано чесний рахунок днів', has(c7done, 'із 7 днів'));
  check('д7/м3: ведемо назад до першого пропущеного дня', has(c7done, 'день 4'));
  await b.shot(SHOTS + '90-route3-day7-comparison.png', { full: true });

  // Дірки треба закрити — інакше маршрут не завершений, а перемикач тем
  // показується ЛИШЕ із завершеного маршруту. Це не обхід перевірки, це
  // рівно те, що зробить людина: кнопка сама веде до пропущеного дня.
  for (const n of [4, 5, 6]) {
    await b.eval(clickText('Далі: день ' + n)); await wait(500);
    check(`д${n}/м3: відкрився пропущений день`,
      await b.eval(`window.__SIA__.lesson.day === ${n}`));
    for (const label of ['Почати', 'Далі', 'Тепер англійською', 'Далі']) {
      await b.eval(clickText(label)); await wait(220);
    }
    // Після дня 6 сьомий уже пройдений, тож наступного непройденого
    // немає — і кнопка веде до підсумків. Це та сама чесна логіка:
    // «далі» показує реально пропущений день, а не наступний за номером.
    await walkOpenDay(n, { nextLabel: n < 6 ? 'Далі: день ' + (n + 1) : 'До підсумків маршруту' });
  }
  await b.eval(`location.hash = '#/route'`); await wait(450);
  check('м3: після закриття дірок маршрут завершений',
    await b.eval(`window.__SIA__.state.completedDays.length === 7`));
  check('м3: головна каже, що маршрут пройдено',
    has(await b.eval(text()), 'Маршрут пройдено'));

  /* ═══════════════════════════════════════════
     ЧЕТВЕРТИЙ МАРШРУТ — «Помітити, що вже є»
     Перевіряємо те, що ламалося раніше саме на нових маршрутах: власні
     уривки, власні id слотів у рамці й власний демо-текст.
     ═══════════════════════════════════════════ */
  await switchRoute(b, 'Помітити, що вже є');
  check('четвертий маршрут відкрився',
    await b.eval(`window.__SIA__.state.activeRoute === 'joy-7'`));
  const r4 = await b.eval(text());
  check('четвертий маршрут має власну обіцянку', has(r4, 'зазвичай узагалі не промовляють'));
  check('прогрес трьох попередніх не втрачено',
    await b.eval(`['fear-7','alone-7','compare-7'].every(id =>
      (window.__SIA__.state.byRoute[id].completedDays || []).length > 0)`));
  await b.shot(SHOTS + '92-route4-home.png', { full: true });

  await b.eval(clickSel('.day.is-active')); await wait(450);
  await b.eval(clickText('Почати')); await wait(250);
  await b.eval(clickText('Далі')); await wait(250);
  check('д1/м4: Псалом 117 (118) звірено', has(await b.eval(text()), 'радіймо та тішмося'));
  check('д1/м4: показані обидві нумерації', has(await b.eval(text()), '118 (117)'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д1/м4: BSB Psalm 118', has(await b.eval(text()), 'This is the day'));
  for (const label of ['Далі', 'Далі', 'Далі']) { await b.eval(clickText(label)); await wait(250); }
  await b.eval(clickText('Згоден, далі')); await wait(350);
  check('д1/м4: екран повторення', has(await b.eval(text()), 'Фраза 1 з 3'));
  await recordInto('.mic', 1400);
  for (let i = 2; i <= 3; i++) {
    await b.eval(clickText('Наступна фраза')); await wait(350);
    await recordInto('.mic', 1200);
  }
  await b.eval(clickText('Завершити')); await wait(600);
  check('д1/м4: урок завершено', has(await b.eval(text()), 'День 1 — пройдено'));

  await b.eval(clickText('Далі: день 2')); await wait(500);
  for (const label of ['Почати', 'Далі', 'Тепер англійською', 'Далі', 'Далі', 'Далі']) {
    await b.eval(clickText(label)); await wait(250);
  }
  check('д2/м4: екран рамки', has(await b.eval(text()), 'Збери'));
  // Слоти цього маршруту звуться gift/reason — знову інакше, ніж у трьох
  // попередніх. Саме на жорстко вписаних назвах слотів ми вже горіли.
  check('д2/м4: варіанти обох слотів намальовані',
    await b.eval(`document.querySelectorAll('.chip').length >= 8`));
  await b.eval(clickText('my own bed', '.chip')); await wait(250);
  await b.eval(clickText('nobody promised me this', '.chip')); await wait(250);
  check('д2/м4: речення зібралося',
    has(await b.eval(text()), "I'm thankful for my own bed, because nobody promised me this."));
  await b.shot(SHOTS + '93-route4-day2-template.png', { full: true });
  await b.eval(clickText('Це моє речення')); await wait(300);
  await b.eval(clickText('Згоден, далі')); await wait(350);
  await recordInto('.mic', 2000);
  await b.eval(clickText('Надіслати на розбір'));
  await analysisReady(); await wait(250);
  check('д2/м4: демо-текст саме четвертого маршруту',
    (await b.eval(`window.__SIA__.lesson.transcript.text`)).includes('I thankful for my own bed'));
  await b.eval(clickText('Так, далі')); await wait(350);
  check('д2/м4: спіймано «I thankful»', has(await b.eval(text()), "I'm thankful"));
  await b.eval(clickText('Показати природнішу версію')); await wait(350);
  check('д2/м4: підмет дописано', 
    (await b.eval(`window.__SIA__.lesson.analysis.improved`)).includes('but it is here'));
  await b.eval(clickText('Далі')); await wait(300);
  await b.eval(clickText('Зберегти цю фразу')); await wait(500);
  check('д2/м4: урок завершено', has(await b.eval(text()), 'День 2 — пройдено'));

  // П'ятий маршрут перевіряємо коротко: уривок, рамка з власними id
  // слотів і власний демо-текст — рівно те, що ламалося на кожній новій
  // темі. Повний прохід сімки вже покритий трьома маршрутами вище.
  await b.eval(`window.__SIA__.state.unlockAll = true`); await wait(100);
  await b.eval(`location.hash = '#/route'`); await wait(400);
  check('м4: з незавершеної теми перемикача немає',
    !has(await b.eval(text()), 'Інша тема'));

  /* ═══════════════════════════════════════════
     СЕРВЕР МОВЧИТЬ — урок мусить дійти до кінця
     Саме в це впоралася тестувальниця 20.09: розбір не відбувся, і день
     закінчувався нічим. Ламаємо розбір навмисно й перевіряємо, що людина
     проходить день, бачить розбір за правилами й знає, що це правила.
     ═══════════════════════════════════════════ */
  await b.eval(`location.hash='#/lesson/4'`); await wait(500);
  check('зламаний розбір: день 4 відкрився', await b.eval(`window.__SIA__.lesson.day === 4`));
  // Підміняємо саме мережевий розбір — так, як він падає насправді.
  await b.eval(`window.__SIA__.providers.llm.analyze = () => {
    const e = new Error('quota'); e.code = 'quota'; return Promise.reject(e);
  }; true`);
  for (const label of ['Почати', 'Далі', 'Тепер англійською', 'Далі', 'Далі', 'Далі',
                       'Я готовий відповідати', 'Згоден, далі']) {
    await b.eval(clickText(label)); await wait(250);
  }
  await recordInto('.mic', 2000);
  await b.eval(clickText('Надіслати на розбір'));
  await analysisReady(); await wait(300);
  await b.eval(clickText('Так, далі')); await wait(400);
  await b.eval(clickText('Показати природнішу версію')); await wait(400);
  const brokeTxt = await b.eval(text());
  check('зламаний розбір: людина бачить розбір за правилами, а не порожнечу',
    has(brokeTxt, 'Розбір за простими правилами'));
  check('зламаний розбір: підписано чесно — без AI',
    has(brokeTxt, 'без AI') || has(brokeTxt, 'просто в телефоні'));
  check('зламаний розбір: не видається за перевірене',
    has(brokeTxt, 'не обов\u2019язково правильне'));
  check('зламаний розбір: пропонує спробувати ще раз без перезапису',
    has(brokeTxt, 'Голос перезаписувати не треба'));
  check('зламаний розбір: виправлений текст усе одно є',
    await b.eval(`(window.__SIA__.lesson.analysis.improved || '').length > 10`));
  check('зламаний розбір: позначено як запасний',
    await b.eval(`window.__SIA__.lesson.analysis.fellBack === true
      && window.__SIA__.lesson.analysis.isDemo === false`));
  await b.shot(SHOTS + '91-fallback-analysis.png', { full: true });
  await b.eval(clickText('Далі')); await wait(300);
  await b.eval(clickText('Зберегти цю фразу')); await wait(500);
  check('зламаний розбір: день усе одно завершено',
    has(await b.eval(text()), 'День 4 — пройдено'));

  /* ═══════════ Налаштування й видалення ═══════════ */
  await b.eval(`location.hash='#/settings'`); await wait(400);
  const setTxt = await b.eval(text());
  check('екран налаштувань', has(setTxt, 'Мої дані'));
  check('є показовий режим «відкрити всі дні»', has(setTxt, 'Відкрити всі готові дні'));
  check('є встановлення на головний екран', has(setTxt, 'Додати на головний екран'));
  await b.shot(SHOTS + '53-settings.png', { full: true });
  await b.eval(clickText('Видалити всі мої дані')); await wait(300);
  check('діалог підтвердження', await b.eval(`!!document.querySelector('.sheet')`));
  await b.eval(clickText('Так, видалити все')); await wait(500);
  check('після видалення — лендинг', has(await b.eval(text()), 'Твоя думка'));
  check('localStorage очищено', await b.eval(`localStorage.getItem('sia.v1') === null`));
  const logAfterWipe = await b.eval(`localStorage.getItem('sia.events') || '[]'`);
  check('журнал подій очищено від старих подій',
    !/lesson_completed|phrase_saved|voice_submitted|onboarding_completed|user_data_deleted/.test(logAfterWipe));

  /* ═══════════ Аналітика без вмісту ═══════════ */
  await b.eval(`localStorage.clear()`);
  await b.goto(URL_BASE); await wait(500);
  const evDump = await b.eval(`JSON.stringify(JSON.parse(localStorage.getItem('sia.events')||'[]'))`);
  check('події логуються', evDump.includes('landing_viewed'));
  check('у подіях немає вільного тексту', !/worried|documents|kill|anxious/i.test(evDump));

  /* ═══════════ Адаптивність ═══════════ */
  for (const [w, hgt, label] of [[320, 568, 'iphone-se'], [430, 932, 'iphone-pro-max'], [1280, 900, 'desktop']]) {
    await b.setViewport(w, hgt, 2);
    await b.goto(URL_BASE); await wait(500);
    check(`немає горизонтального скролу @ ${w}px (${label})`,
      await b.eval('document.documentElement.scrollWidth <= window.innerWidth + 1'));
    await b.shot(SHOTS + `60-width-${w}.png`);
  }

  await b.setViewport(390, 844, 2);
  await b.goto(URL_BASE); await wait(400);
  await b.eval(`document.documentElement.style.fontSize='22px'`); await wait(200);
  check('великий системний шрифт не ламає лейаут',
    await b.eval('document.documentElement.scrollWidth <= window.innerWidth + 1'));
  await b.shot(SHOTS + '61-large-font.png');

  /* ═══════════ PWA ═══════════ */
  await b.goto(URL_BASE); await wait(1200);
  const manifest = await b.eval(`fetch('./public/manifest.webmanifest').then(r=>r.ok?r.json():null).then(j=>j?JSON.stringify(j):null)`);
  check('manifest доступний і валідний', !!manifest && manifest.includes('standalone'));
  const swReg = await b.eval(`navigator.serviceWorker.getRegistrations().then(r=>r.length)`);
  check('service worker зареєстровано', swReg > 0, `реєстрацій: ${swReg}`);

  /* ═══════════ A7: яка версія працює ═══════════ */
  const liveVer = await b.eval(`fetch('./version.json',{cache:'no-store'}).then(r=>r.ok?r.text():null)`);
  check('version.json віддається сервером', !!liveVer && liveVer.includes('stamp'), String(liveVer).slice(0, 80));
  const stamp = liveVer ? JSON.parse(liveVer).stamp : null;
  check('застосунок знає свою версію',
    await b.eval(`!!(window.__SIA_BUILD__ && window.__SIA_BUILD__.stamp)`));
  check('версія в застосунку та сама, що й на сервері',
    await b.eval(`window.__SIA_BUILD__.stamp === ${JSON.stringify(stamp)}`));
  const swCache = await b.eval(`fetch('./sw.js').then(r=>r.text()).then(t=>(t.match(/const CACHE = '([^']*)'/)||[])[1]||'')`);
  check('ім\u2019я кешу service worker несе ту саму версію',
    swCache === 'sia-' + stamp, `${swCache} проти sia-${stamp}`);

  // Сюди ми приходимо після очищення localStorage, тож без онбордингу
  // екран налаштувань просто не відкриється — показався б лендинг.
  await b.eval(`const s = window.__SIA__.state; s.onboarded = true; s.mode = 'open';
    window.__SIA__.go('#/settings'); true`);
  await wait(500);
  const verTxt = await b.eval(text());
  check('у налаштуваннях видно версію', has(verTxt, 'Версія застосунку') && has(verTxt, stamp.split('+')[1]),
    verTxt.slice(0, 120));
  // Кнопка мусить сказати правду про стан, а не мовчки заспокоїти.
  await b.eval(clickText('Перевірити, чи є новіша версія')); await wait(900);
  check('перевірка версії каже, що копія остання',
    has(await b.eval(text()), 'У тебе остання версія'));
  await b.shot(SHOTS + '96-version.png', { full: true });

  /* ═══════════════════════════════════════════
     СЬОМИЙ МАРШРУТ — «Коли сил немає» (tired-7)
     Коротка перевірка найновішої теми, і стоїть вона в самому кінці
     навмисно: тут ми перемикаємо маршрут напряму в стані, а не через
     інтерфейс, і такий перемикач посеред прогону зіпсував би всі
     наступні переходи за номером дня — на цьому вже горіли.
     ═══════════════════════════════════════════ */
  await b.setViewport(390, 844, 2);
  await b.goto(URL_BASE); await wait(600);
  await b.eval(`localStorage.clear(); const s = window.__SIA__.state;
    s.onboarded = true; s.mode = 'christian'; s.activeRoute = 'tired-7'; s.unlockAll = true;
    window.__SIA__.go('#/route'); true`);
  await wait(500);
  check('м7: тема відкрилася', await b.eval(`window.__SIA__.state.activeRoute === 'tired-7'`));
  const r7txt = await b.eval(text());
  check('м7: власна обіцянка теми', has(r7txt, 'попросиш про відпочинок або допомогу'));
  sweepStray('м7 / домашній', r7txt);

  // День 1 — повторення за диктором. Три фрази, жодного розбору.
  await b.eval(`window.__SIA__.go('#/lesson/1')`); await wait(500);
  await b.eval(clickText('Почати')); await wait(250);
  await b.eval(clickText('Далі')); await wait(250);
  check('д1/м7: Матвія 11:28 звірено', has(await b.eval(text()), 'струджені та обтяжені'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  check('д1/м7: BSB Matthew 11', has(await b.eval(text()), 'weary and burdened'));
  for (const label of ['Далі', 'Далі', 'Далі']) { await b.eval(clickText(label)); await wait(250); }
  await b.eval(clickText('Згоден, далі')); await wait(350);
  check('д1/м7: екран повторення', has(await b.eval(text()), 'Фраза 1 з 3'));
  await recordInto('.mic', 1400);
  for (let i = 2; i <= 3; i++) {
    await b.eval(clickText('Наступна фраза')); await wait(350);
    await recordInto('.mic', 1200);
  }
  await b.eval(clickText('Завершити')); await wait(600);
  const d1done7 = await b.eval(text());
  check('д1/м7: урок завершено', has(d1done7, 'День 1 — пройдено'));
  // Фраза-заохочення дня 1 — РЯДОК, а не масив. Масив DOM склеїв би через
  // кому: «…щодня.,Завтра вже обиратимеш…». У чернетці теми стояв масив.
  check('д1/м7: заохочення не склеєне комами', !/\.,/.test(d1done7), d1done7.slice(0, 160));

  // День 2 — рамка. Слоти власні (tired/time), і їх саме два, як у решті
  // маршрутів: речення на три слоти виходило найдовшим у застосунку.
  await b.eval(clickText('Далі: день 2')); await wait(500);
  for (const label of ['Почати', 'Далі', 'Тепер англійською', 'Далі', 'Далі', 'Далі']) {
    await b.eval(clickText(label)); await wait(250);
  }
  check('д2/м7: екран рамки', has(await b.eval(text()), 'Збери'));
  check('д2/м7: варіанти обох слотів намальовані',
    await b.eval(`document.querySelectorAll('.chip').length >= 8`));
  await b.eval(clickText('call my mom', '.chip')); await wait(250);
  await b.eval(clickText('eat', '.chip')); await wait(250);
  check('д2/м7: речення зібралося',
    has(await b.eval(text()), 'I’m too tired to call my mom, and I don’t even have time to eat.'));
  await b.shot(SHOTS + '95-route7-day2-template.png', { full: true });

  // День 7 — монолог. Обіцяно 60–90 секунд, тож і лічильник мусить
  // показувати півтори хвилини, а не хвилину.
  await b.eval(`window.__SIA__.go('#/lesson/7')`); await wait(500);
  for (const label of ['Почати', 'Далі', 'Тепер англійською', 'Далі', 'Далі', 'Далі',
                       'Я готовий відповідати', 'Згоден, далі']) {
    await b.eval(clickText(label)); await wait(250);
  }
  const d7 = await b.eval(text());
  check('д7/м7: запис дає півтори хвилини, як і обіцяно', has(d7, '1:30'), d7.slice(0, 200));

  /* ═══════════════════════════════════════════
     ВОСЬМИЙ МАРШРУТ — «Чекати й не знати» (wait-7)
     Найобережніша тема застосунку: поряд війна, зниклі й документи.
     Перевіряємо те саме, що й у сьомій, плюс уривок дня 6 — саме він
     був заблокований до звірки Йова 2:13.
     ═══════════════════════════════════════════ */
  await b.goto(URL_BASE); await wait(600);
  await b.eval(`localStorage.clear(); const s = window.__SIA__.state;
    s.onboarded = true; s.mode = 'open'; s.activeRoute = 'wait-7'; s.unlockAll = true;
    window.__SIA__.go('#/route'); true`);
  await wait(500);
  check('м8: тема відкрилася', await b.eval(`window.__SIA__.state.activeRoute === 'wait-7'`));
  const r8txt = await b.eval(text());
  check('м8: власна обіцянка теми', has(r8txt, 'підтримаєш того, хто теж чекає'));
  sweepStray('м8 / домашній', r8txt);

  // День 2 — рамка з власними id слотів (what/where).
  await b.eval(`window.__SIA__.go('#/lesson/2')`); await wait(500);
  for (const label of ['Почати', 'Далі', 'Тепер англійською', 'Далі', 'Далі', 'Далі']) {
    await b.eval(clickText(label)); await wait(250);
  }
  check('д2/м8: екран рамки', has(await b.eval(text()), 'Збери'));
  await b.eval(clickText('news from home', '.chip')); await wait(250);
  await b.eval(clickText('my phone', '.chip')); await wait(250);
  check('д2/м8: речення зібралося',
    has(await b.eval(text()), 'I’m waiting for news from home, and I keep checking my phone.'));

  // День 6 — уривок, який був заблокований до звірки.
  await b.eval(`window.__SIA__.go('#/lesson/6')`); await wait(500);
  await b.eval(clickText('Почати')); await wait(250);
  await b.eval(clickText('Далі')); await wait(250);
  const d6w = await b.eval(text());
  check('д6/м8: Йов 2:13 на екрані', has(d6w, 'сім день та сім ночей'));
  check('д6/м8: уривок позначено як звірений', !has(d6w, 'не звірено') && !has(d6w, 'needs-verification'));
  await b.eval(clickText('Тепер англійською')); await wait(250);
  await b.eval(clickText('Далі')); await wait(250);
  check('д6/м8: застереження проти «все буде добре» показане',
    has(await b.eval(text()), 'все буде добре'));

  // День 7 — монолог, півтори хвилини.
  await b.eval(`window.__SIA__.go('#/lesson/7')`); await wait(500);
  for (const label of ['Почати', 'Далі', 'Тепер англійською', 'Далі', 'Далі', 'Далі',
                       'Я готовий відповідати', 'Згоден, далі']) {
    await b.eval(clickText(label)); await wait(250);
  }
  check('д7/м8: запис дає півтори хвилини, як і обіцяно',
    has(await b.eval(text()), '1:30'));

  /* ═══════════════════════════════════════════
     ТВОЇ СЛОВА — те, що в людини вже назбиралося
     Найнебезпечніше тут — приписати людині сказане. Перевіряємо саме
     це: конструкція, яку розбір знайшов у відповіді, позначена «ти це
     сказав», а дві інші — ні, хоча їх так само показували.
     ═══════════════════════════════════════════ */
  {
    const t1 = getLesson(1, 'fear-7').targets;
    const saidId = t1[0].id;
    await b.goto(URL_BASE); await wait(600);
    await b.eval(`localStorage.clear(); const s = window.__SIA__.state;
      s.onboarded = true; s.mode = 'christian'; s.activeRoute = 'fear-7';
      s.completedDays = [1];
      s.lessons = { '1': { completed: true, speechMs: 21000, usedTargets: [${JSON.stringify(saidId)}] } };
      s.savedPhrases = [{ id: 'p1', text: 'I am scared but I am doing it anyway', day: 1, at: Date.now() }];
      // localStorage.clear() не чистить стан у пам'яті, а в ньому лежить
      // прогрес попередніх секцій прогону. Без цього рядка числа на
      // екрані правдиві, але не ті, які перевіряє тест.
      s.byRoute = {};
      // І показовий режим: якщо він лишився увімкненим, анонси інших тем
      // не малюються, а саме їх перевіряє рядок про відмінок.
      s.unlockAll = false;
      window.__SIA__.go('#/route'); window.__SIA__.render(); true`);
    await waitFor(`document.getElementById('root').innerText.includes('день пройдено')`,
      { label: 'числа на головній' });
    const home = await b.eval(text());
    check('головна: три числа видно', has(home, 'день пройдено') && has(home, 'говорив англійською') && has(home, 'своя фраза'),
      home.slice(0, 200));
    check('головна: секунди мовлення, а не мілісекунди', has(home, '21 с'));
    // «Ще 7 теми» прожило доти, доки тем було три.
    check('головна: число й форма слова збігаються', has(home, '8 тем,') && !has(home, '8 теми'));
    check('головна: немає горизонтального скролу',
      await b.eval('document.documentElement.scrollWidth <= window.innerWidth + 1'));
    sweepStray('твої слова / головна', home);
    await b.shot(SHOTS + '97-home-numbers.png', { full: false });

    check('кнопка «Твої слова» відкриває екран', await b.eval(clickText('Твої слова')));
    await wait(500);
    const wtxt = await b.eval(text());
    check('твої слова: екран відкрився', has(wtxt, 'Твої слова') && has(wtxt, 'вжив у своїй відповіді'));
    check('твої слова: сказане позначене', has(wtxt, 'ти це сказав'));
    check('твої слова: несказане НЕ видається за сказане',
      has(wtxt, 'показували, але ти цього не сказав'));
    check('твої слова: рівно одна позначка «сказав» на три конструкції',
      (wtxt.match(/ти це сказав/g) || []).length === 1,
      String((wtxt.match(/ти це сказав/g) || []).length));
    check('твої слова: власне речення людини показане',
      has(wtxt, 'I am scared but I am doing it anyway'));
    check('твої слова: власні речення не перекладаються',
      has(wtxt, 'Ми їх не перекладаємо'));
    sweepStray('твої слова / список', wtxt);
    await b.shot(SHOTS + '98-words.png', { full: true });

    check('повторення відкривається', await b.eval(clickText('Повторити')));
    await waitFor(`document.getElementById('root').innerText.includes('Показати переклад')`,
      { label: 'колода' });
    const deck1 = await b.eval(text());
    check('колода: лічильник є', has(deck1, '1 з 3'), deck1.slice(0, 120));
    check('колода: переклад спершу прихований', !has(deck1, 'Мені страшно'));
    await b.eval(clickText('Показати переклад')); await wait(350);
    const deck2 = await b.eval(text());
    check('колода: переклад з уроку, а не вигаданий', has(deck2, 'Мені страшно'));
    sweepStray('твої слова / колода', deck2);
    await b.eval(clickText('Далі'));
    await waitFor(`document.getElementById('root').innerText.includes('2 з 3')`, { label: 'друга картка' });
    check('колода: йде далі', has(await b.eval(text()), '2 з 3'));
    await b.shot(SHOTS + '99-words-deck.png', { full: false });
  }

  /* ═══════════════════════════════════════════
     ПОКАЗОВИЙ РЕЖИМ ІЗ ПОСИЛАННЯ (?all=1)
     Посилання для того, хто оцінює продукт: усі теми й усі дні одразу,
     без походів у налаштування. Для звичайного користувача правило
     «одна сімка за раз» лишається — це перевіряється тут же.
     ═══════════════════════════════════════════ */
  await b.goto(URL_BASE + '?all=1');
  await wait(700);
  check('показовий режим: параметр зник з адреси',
    await b.eval(`location.search.indexOf('all=') === -1`),
    await b.eval(`location.search`));
  check('показовий режим: увімкнувся сам',
    await b.eval(`window.__SIA__.state.unlockAll === true`));

  await b.eval(`const s = window.__SIA__.state; s.onboarded = true; s.mode = 'open';
    s.completedDays = []; s.byRoute = {}; window.__SIA__.go('#/route'); window.__SIA__.render(); true`);
  await waitFor(`document.getElementById('root').innerText.includes('показовий режим')`,
    { label: 'усі теми' });
  const allTxt = await b.eval(text());
  check('показовий режим: названий вголос', has(allTxt, 'показовий режим'));
  check('показовий режим: на мапі немає замкнених зупинок',
    await b.eval(`document.querySelectorAll('.isle.is-locked').length === 0`));
  check('показовий режим: замкнених анонсів уже немає',
    !has(allTxt, 'Відкриється після сьомого дня'));
  check('показовий режим: сьомий день доступний одразу',
    await b.eval(`!document.querySelectorAll('.day')[6].disabled`));
  sweepStray('показовий режим', allTxt);
  await b.shot(SHOTS + '94-demo-all.png', { full: true });

  // А без параметра все лишається замкненим, як і було.
  await b.goto(URL_BASE);
  await wait(600);
  await b.eval(`localStorage.clear(); const s = window.__SIA__.state;
    s.onboarded = true; s.mode = 'open'; s.unlockAll = false;
    s.completedDays = []; s.byRoute = {}; window.__SIA__.go('#/route'); window.__SIA__.render(); true`);
  await waitFor(`document.querySelectorAll('.isle.is-locked').length > 0`, { label: 'звичайний режим' });
  const lockedTxt = await b.eval(text());
  check('без параметра теми лишаються замкненими',
    has(lockedTxt, 'Наступна відкриється, коли пройдеш цю') && !has(lockedTxt, 'показовий режим'),
    lockedTxt.slice(0, 160));
  check('без параметра сьомий день замкнений',
    await b.eval(`document.querySelectorAll('.day')[6].disabled === true`));

  /* ═══════════ Підсумок ═══════════ */
  const FONT_NOISE = /fonts\.(googleapis|gstatic)\.com|ERR_TUNNEL_CONNECTION_FAILED|favicon/i;
  const errs = b.logs.filter(l => l.level === 'error' && !FONT_NOISE.test(l.text));
  // Найдешевша перевірка на цілий клас помилок: DOM перетворює null на текст
  // «null», і він мовчки з'являється на екрані. Те саме з undefined і NaN.
  // ── «Згадай фразу»: відкладене пригадування ──────────────────────
  //
  // Ядро продукту за всіма дослідженнями. Перевіряємо головне: спершу
  // показують УКРАЇНСЬКЕ значення, англійська з'являється лише після
  // спроби, і відповідь справді лягає в розклад.
  {
    const days = [1, 2];
    const seed = JSON.stringify({
      version: 1, onboarded: true, name: 'Олег', region: 'us', comfort: 'few',
      mode: 'christian', activeRoute: 'fear-7', activeDay: 3, completedDays: days,
      savedPhrases: [], byRoute: {},
      lessons: Object.fromEntries(days.map(d => [String(d), { completed: true, speechMs: 30000, usedTargets: [] }])),
      consent: { voice: true, at: null }, privacy: { keepAudio: false },
      recordings: {}, createdAt: null,
    });
    await b.goto(URL_BASE);
    await b.eval(`localStorage.setItem('sia.v1', ${JSON.stringify(seed)})`);
    await b.goto(URL_BASE); await wait(500);
    await b.eval(`location.hash='#/lesson/3'`); await wait(450);
    const before = await b.eval(text());
    check('пригадування: картка є на початку уроку', has(before, 'Згадай фразу'));
    check('пригадування: англійської ще не видно',
      await b.eval(`!/[A-Za-z]{3}/.test(document.querySelector('.card[style*="surface-2"]').innerText.replace(/Згадай фразу/i,''))`));
    await b.eval(clickText('Показати відповідь')); await wait(250);
    const after = await b.eval(text());
    check('пригадування: відповідь відкривається лише після спроби',
      has(after, 'Згадав сам') && has(after, 'Не згадав'));
    check('пригадування: «не згадав» не звучить як докір',
      has(after, 'хай повернеться') && !has(after, 'помилк'));
    await b.eval(clickText('Згадав сам')); await wait(350);
    check('пригадування: відповідь лягла в розклад',
      await b.eval(`(() => {
        const r = (JSON.parse(localStorage.getItem('sia.v1')) || {}).recall || {};
        const k = Object.keys(r)[0];
        return !!k && r[k].step === 1 && r[k].due > Date.now();
      })()`));
    await b.shot(SHOTS + '96-recall.png', { full: true });
  }

  // ── «Склади речення» ──────────────────────────────────────────────
  //
  // Перша гра в застосунку. Перевіряємо не веселощі, а межі: гра бере
  // тільки те, що людина проходила, підказка ставить одне слово, а не
  // показує все, і на екрані немає нічого, що її оцінює.
  {
    const days = [1, 2, 3];
    const seed = JSON.stringify({
      version: 1, onboarded: true, name: 'Олег', region: 'us', comfort: 'few',
      mode: 'christian', activeRoute: 'fear-7', activeDay: 4, completedDays: days,
      savedPhrases: [], byRoute: {},
      lessons: Object.fromEntries(days.map(d => [String(d), { completed: true, speechMs: 40000, usedTargets: [] }])),
      consent: { voice: true, at: null }, privacy: { keepAudio: false },
      recordings: {}, createdAt: null,
    });
    await b.goto(URL_BASE);
    await b.eval(`localStorage.setItem('sia.v1', ${JSON.stringify(seed)})`);
    await b.goto(URL_BASE); await wait(500);
    await b.eval(`location.hash='#/words'`); await wait(450);
    check('гра: кнопка є у «Твоїх словах»', has(await b.eval(text()), 'Склади речення зі слів'));
    await b.eval(clickText('Склади речення зі слів')); await wait(400);
    const start = await b.eval(text());
    check('гра: відкрилася і пояснює, що робити', has(start, 'Натискай слова знизу'));
    check('гра: видно, скільки речень попереду', has(start, 'Речення 1 /'));
    check('гра: на екрані немає ні очок, ні таймера',
      !/\bочк|\bбал|секунд|таймер/i.test(start));
    // Підказка — це український переклад. Якщо показати ще й англійську
    // конструкцію, відповідь часто стоятиме прямо в заголовку.
    check('гра: відповіді немає в заголовку',
      has(start, 'Збери англійське речення'));

    const chips = await b.eval(`document.querySelectorAll('.sb__bank .sb__w').length`);
    check('гра: слова врозкид, їх більше трьох', chips >= 4);

    // Перше слово застосунок ставить сам, бо приклад може починатися з
    // того, чого немає в українській підказці.
    const seeded = await b.eval(`document.querySelectorAll('.sb__line .sb__w').length`);
    check('гра: перше слово вже стоїть', seeded === 1);
    // Підказка додає рівно одне слово за натискання, а не все речення.
    await b.eval(clickText('Підказка')); await wait(200);
    check('гра: підказка додає одне слово, а не все речення',
      (await b.eval(`document.querySelectorAll('.sb__line .sb__w').length`)) === seeded + 1);

    for (let n = 0; n < 14; n++) {
      if (await b.eval(`/А тепер скажи це вголос/.test(document.getElementById('root').innerText)`)) break;
      await b.eval(clickText('Підказка')); await wait(140);
    }
    const done = await b.eval(text());
    check('гра: складене речення веде назад до голосу', has(done, 'А тепер скажи це вголос'));
    await b.shot(SHOTS + '95-build-sentence.png', { full: true });
  }

  // ── День 6: розмова з живою людиною ───────────────────────────────
  //
  // Найсміливіший крок маршруту. Перевіряємо три речі, яких бракувало:
  // план на екрані завершення, питання наступного разу, і те, що
  // питання більше не повертається.
  {
    const seed = (days) => JSON.stringify({
      version: 1, onboarded: true, name: 'Олег', region: 'us', comfort: 'few',
      mode: 'christian', activeRoute: 'fear-7', activeDay: 6, completedDays: days,
      savedPhrases: [], byRoute: {},
      lessons: Object.fromEntries(days.map(d => [d, { completed: true, speechMs: 40000 }])),
      consent: { voice: true, at: null }, privacy: { keepAudio: false },
      recordings: {}, createdAt: null,
    });
    await b.goto(URL_BASE);
    await b.eval(`localStorage.setItem('sia.v1', ${JSON.stringify(seed([1,2,3,4,5]))})`);
    await b.goto(URL_BASE); await wait(500);
    await b.eval(`location.hash='#/lesson/6'`); await wait(400);
    await b.eval(`window.__SIA__.lesson.step = 15; window.__SIA__.render()`); await wait(350);
    const done6 = await b.eval(text());
    check('д6: сказано, кому можна сказати', has(done6, 'Кому можна сказати'));
    check('д6: названа конкретна фраза', has(done6, "I've been carrying this alone"));
    check('д6: є фраза на випадок «не зрозумів»', has(done6, 'Can you say that again'));

    await b.goto(URL_BASE);
    await b.eval(`localStorage.setItem('sia.v1', ${JSON.stringify(seed([1,2,3,4,5,6]))})`);
    await b.goto(URL_BASE); await wait(600);
    check('д6: наступного разу застосунок питає, чи вдалося',
      has(await b.eval(text()), 'Вдалося сказати це живій людині'));
    await b.eval(clickText('Не наважився')); await wait(350);
    const after = await b.eval(text());
    check('д6: відмова не звучить як докір', has(after, 'Нічого страшного'));
    check('д6: питання зникло одразу', !has(after, 'Вдалося сказати це живій людині'));
    await b.goto(URL_BASE); await wait(600);
    check('д6: питання не повертається після перезавантаження',
      !has(await b.eval(text()), 'Вдалося сказати це живій людині'));
  }

  check('на жодному пройденому екрані не лишилося «null» / «undefined» / «NaN»',
    !strayValues.length, strayValues.join(' | ') || 'чисто');

  check('немає помилок у консолі (крім недоступного Google Fonts у пісочниці)',
    errs.length === 0, errs.map(e => e.text).join(' | ').slice(0, 200));
  check('шрифт має робочий системний фолбек',
    await b.eval(`getComputedStyle(document.body).fontFamily.includes('-apple-system')`));

} catch (e) {
  fail++;
  results.push('FAIL  критична помилка прогону — ' + e.message);
  console.error('\nКРИТИЧНА ПОМИЛКА:', e.message);
} finally {
  await b.close();
}

console.log(`\n────────────────────────────\nPASS: ${pass}   FAIL: ${fail}\n`);
writeFileSync(new URL('../TEST_RESULTS.txt', import.meta.url).pathname,
  `Наскрізний прогін — ${new Date().toISOString()}\nChromium headless, 390×844 @2x\nПройдено всі сім днів маршруту підряд.\n\n` +
  results.join('\n') + `\n\nPASS: ${pass}   FAIL: ${fail}\n`);
process.exit(fail ? 1 : 0);
