// Читабельність: контраст тексту і швидкість появи.
//
// Навіщо цей тест. Фідбек 07.12.2026: «текст блідий, світло-сірий на
// білому, і повільно проявляється». Аудиторія — дорослі 40–55 років, які
// читають із телефона в транспорті. Тому це не косметика, а бар'єр.
//
// Тест рахує реальні коефіцієнти контрасту з src/styles.css за формулою
// WCAG 2.1 і не дає майбутній правці палітри знову зробити текст блідим.
//
// Пороги: 4.5:1 для звичайного тексту, 3:1 для нетекстових елементів
// (рамка, фокусне кільце).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const CSS = readFileSync(
  fileURLToPath(new URL('../src/styles.css', import.meta.url)),
  'utf8'
);

// ── розбір токенів ────────────────────────────────────────────────

function block(startRe) {
  const m = CSS.match(startRe);
  if (!m) throw new Error('не знайшов блок: ' + startRe);
  const from = m.index + m[0].length;
  let depth = 1, i = from;
  while (i < CSS.length && depth > 0) {
    if (CSS[i] === '{') depth++;
    else if (CSS[i] === '}') depth--;
    i++;
  }
  return CSS.slice(from, i - 1);
}

function tokens(text) {
  const out = {};
  const re = /--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\s*;/g;
  let m;
  while ((m = re.exec(text))) out[m[1]] = m[2];
  return out;
}

const LIGHT = tokens(block(/^:root\s*\{/m));
const DARK = tokens(block(/^:root\[data-theme="dark"\]\s*\{/m));

// ── формула WCAG ──────────────────────────────────────────────────

function rgb(hex) {
  let c = hex.replace('#', '');
  if (c.length === 3) c = [...c].map((ch) => ch + ch).join('');
  if (c.length === 8) c = c.slice(0, 6); // альфу відкидаємо
  return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16));
}
function channel(v) {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
function luminance(hex) {
  const [r, g, b] = rgb(hex).map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(fg, bg) {
  const a = luminance(fg), b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// ── пари, які справді є в CSS як текст на фоні ────────────────────

const TEXT_PAIRS = [
  ['ink', 'bg'], ['ink', 'surface'], ['ink', 'surface-2'],
  ['ink-2', 'bg'], ['ink-2', 'surface'], ['ink-2', 'surface-2'],
  ['muted', 'bg'], ['muted', 'surface'], ['muted', 'surface-2'],
  ['sage', 'bg'], ['sage', 'surface'], ['sage', 'sage-soft'],
  ['accent', 'bg'], ['accent', 'surface'], ['accent', 'accent-soft'],
  ['accent-ink', 'bg'], ['accent-ink', 'surface'],
  ['accent-deep', 'accent-soft'],
  ['scripture-ink', 'scripture-bg'],
  ['human-ink', 'human-bg'],
  ['you-ink', 'you-bg'],
  ['natural-ink', 'natural-bg'],
  ['natural-dim', 'natural-bg'],
  ['ok', 'bg'], ['ok', 'surface'],
  ['warn', 'bg'], ['warn', 'surface'],
  ['danger', 'bg'], ['danger', 'surface'],
];

// clay як текст є тільки в темній темі (.banner, .pill--mock)
const DARK_ONLY_TEXT_PAIRS = [['clay', 'bg'], ['clay', 'surface']];

// нетекстові: межа елемента, який можна натиснути, і фокусне кільце — поріг 3:1.
// --line (тонкі декоративні лінії між блоками) сюди не входить: WCAG 1.4.11
// вимагає 3:1 від елементів керування, а не від розділювачів.
const NON_TEXT_PAIRS = [
  ['clay', 'bg'], ['clay', 'surface'],
  ['line-strong', 'bg'], ['line-strong', 'surface'], ['line-strong', 'surface-2'],
];

function check(theme, name, pairs, min) {
  for (const [f, b] of pairs) {
    const fg = theme[f], bg = theme[b];
    assert.ok(fg, `${name}: немає токена --${f}`);
    assert.ok(bg, `${name}: немає токена --${b}`);
    const r = contrast(fg, bg);
    assert.ok(
      r >= min,
      `${name}: --${f} (${fg}) на --${b} (${bg}) дає ${r.toFixed(2)}:1, треба ${min}:1`
    );
  }
}

test('світла тема: текст має контраст не менше 4.5:1', () => {
  check(LIGHT, 'світла', TEXT_PAIRS, 4.5);
});

test('темна тема: текст має контраст не менше 4.5:1', () => {
  check(DARK, 'темна', [...TEXT_PAIRS, ...DARK_ONLY_TEXT_PAIRS], 4.5);
});

test('рамки й фокусні кільця мають контраст не менше 3:1', () => {
  check(LIGHT, 'світла', NON_TEXT_PAIRS, 3);
  check(DARK, 'темна', NON_TEXT_PAIRS, 3);
});

test('текст на головній кнопці і на пройденому дні читається', () => {
  // .btn--primary: #FFFDF3 на --accent; .day.is-done .day__node: #FFFDF3 на --sage
  for (const [theme, name] of [[LIGHT, 'світла'], [DARK, 'темна']]) {
    const onAccent = contrast('#FFFDF3', theme['accent']);
    const onSage = contrast('#FFFDF3', theme['sage']);
    // у темній темі кнопка має темний текст — перевіряємо найкращий із двох
    const best = (fg2, bg) => Math.max(contrast('#FFFDF3', bg), contrast(fg2, bg));
    assert.ok(
      best('#14200F', theme['accent']) >= 4.5,
      `${name}: текст кнопки на --accent (${theme['accent']}) — ${onAccent.toFixed(2)}:1`
    );
    assert.ok(
      best('#14200F', theme['sage']) >= 4.5,
      `${name}: текст на --sage (${theme['sage']}) — ${onSage.toFixed(2)}:1`
    );
  }
});

test('банер попередження читається у світлій темі', () => {
  // .banner у світлій темі: color #6E4519 на --clay-soft
  const r = contrast('#6E4519', LIGHT['clay-soft']);
  assert.ok(r >= 4.5, `банер: ${r.toFixed(2)}:1`);
});

// ── швидкість появи тексту ────────────────────────────────────────

function ms(value) {
  const v = String(value).trim();
  if (v.endsWith('ms')) return parseFloat(v);
  if (v.endsWith('s')) return parseFloat(v) * 1000;
  return NaN;
}

test('текст не «проявляється» довго: поява до 200 мс', () => {
  const screen = CSS.match(/\.screen\s*\{[^}]*animation:\s*fade-up\s+([\d.]+m?s)/);
  assert.ok(screen, 'не знайшов анімацію .screen');
  assert.ok(
    ms(screen[1]) <= 200,
    `.screen проявляється ${ms(screen[1])} мс, має бути не більше 200`
  );

  const reveal = CSS.match(/\.reveal\s*\{\s*animation:\s*fade-up\s+([\d.]+m?s)/);
  assert.ok(reveal, 'не знайшов анімацію .reveal');
  const dur = ms(reveal[1]);
  assert.ok(dur <= 200, `.reveal проявляється ${dur} мс, має бути не більше 200`);

  // затримки по кроках не мають складатися в довге очікування
  const delays = [...CSS.matchAll(/\.reveal\[data-d="\d"\]\s*\{\s*animation-delay:\s*([\d.]+m?s)\s*\}/g)]
    .map((m) => ms(m[1]));
  assert.ok(delays.length >= 5, 'очікував затримки для п\'яти кроків');
  const worst = dur + Math.max(...delays);
  assert.ok(
    worst <= 250,
    `останній блок тексту з'являється через ${worst} мс, має бути не більше 250`
  );
});

test('прозорість не гасить основний текст', () => {
  // opacity на текстових правилах множить контраст і ламає читабельність.
  // Дозволяємо її лише там, де це декор: стрілка кнопки, вимкнена кнопка,
  // замкнений день, хвилі запису, зачеркнуте «до».
  const ALLOWED = [
    '.btn > .btn__arrow', '.btn:disabled', '.day.is-locked .day__card',
    '.mini-wave i', '.limitbar', '.player__btn:disabled', '.fix__before',
    '.eq i', '.mic', '.wave i',
  ];
  const re = /([^{}]+)\{([^}]*opacity:\s*(0?\.\d+)[^}]*)\}/g;
  const bad = [];
  let m;
  while ((m = re.exec(CSS))) {
    const sel = m[1].trim().split('\n').pop().trim();
    const value = parseFloat(m[3]);
    if (value >= 0.9) continue;
    if (ALLOWED.some((a) => sel.includes(a))) continue;
    if (/@keyframes|from|to|%/.test(sel)) continue;
    bad.push(`${sel} → opacity ${value}`);
  }
  assert.deepEqual(bad, [], 'прозорість на текстових правилах:\n' + bad.join('\n'));
});
