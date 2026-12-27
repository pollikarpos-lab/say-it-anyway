// Класифікація відмов мікрофона. Одна й та сама помилка браузера означає
// дві різні речі, і від того, яку з них ми покажемо, залежить, чи піде
// людина щось налаштовувати даремно.
import test from 'node:test';
import assert from 'node:assert/strict';

/** Ставить мінімальне вікно/документ так, як їх бачить браузер. */
function withEnv({ embedded = false, policyAllowsMic = undefined }, fn) {
  const top = {};
  const self = embedded ? {} : top;
  globalThis.window = { self, top };
  globalThis.document = {};
  if (policyAllowsMic !== undefined) {
    globalThis.document.featurePolicy = { allowsFeature: (f) => f === 'microphone' ? policyAllowsMic : true };
  }
  try { return fn(); }
  finally { delete globalThis.window; delete globalThis.document; }
}

const err = (name) => Object.assign(new Error(name), { name });

const { classifyMicError, MIC_ERRORS, inEmbeddedFrame } = await import('../src/lib/audio.js');

test('окрема вкладка: відмова — це відмова людини', () => {
  withEnv({ embedded: false }, () => {
    assert.equal(classifyMicError(err('NotAllowedError')), MIC_ERRORS.DENIED);
  });
});

test('вбудоване вікно: та сама помилка — це рамка, а не людина', () => {
  withEnv({ embedded: true }, () => {
    assert.equal(classifyMicError(err('NotAllowedError')), MIC_ERRORS.EMBEDDED);
    assert.equal(classifyMicError(err('SecurityError')), MIC_ERRORS.EMBEDDED);
  });
});

test('політика рамки має пріоритет над здогадкою про вкладеність', () => {
  withEnv({ embedded: false, policyAllowsMic: false }, () => {
    assert.equal(classifyMicError(err('NotAllowedError')), MIC_ERRORS.EMBEDDED);
  });
  withEnv({ embedded: true, policyAllowsMic: true }, () => {
    // Рамка дозвіл передає — отже, відхилила таки людина.
    assert.equal(classifyMicError(err('NotAllowedError')), MIC_ERRORS.DENIED);
  });
});

test('відсутній мікрофон не плутається з забороною', () => {
  withEnv({ embedded: true }, () => {
    assert.equal(classifyMicError(err('NotFoundError')), MIC_ERRORS.NOTFOUND);
  });
});

test('немає API: у вкладці — старий браузер, у рамці — рамка', () => {
  withEnv({ embedded: false }, () => {
    assert.equal(classifyMicError(err('NotSupportedError')), MIC_ERRORS.UNSUPPORTED);
  });
  withEnv({ embedded: true }, () => {
    assert.equal(classifyMicError(err('NotSupportedError')), MIC_ERRORS.EMBEDDED);
  });
});

test('недоступний window.top вважається чужою рамкою', () => {
  globalThis.window = { get self() { return {}; }, get top() { throw new Error('cross-origin'); } };
  globalThis.document = {};
  try { assert.equal(inEmbeddedFrame(), true); }
  finally { delete globalThis.window; delete globalThis.document; }
});

// ── ТИША ПЕРЕД ЗАПИТОМ ──────────────────────────────────────────────
// У статистиці `stt_empty` траплявся чотири рази. Кожен — витрачений
// запит в OpenAI і холодне «у записі не почуто мовлення» вже ПІСЛЯ
// очікування. Рівень сигналу ми й так міряємо для хвилі, тож тишу можна
// побачити одразу й безкоштовно.
//
// Але сам запобіжник небезпечніший за проблему, яку він лікує: якщо він
// спрацює на живому голосі, людина не пройде урок узагалі. Тому нижче
// перевіряються не стільки спрацювання, скільки ДВІ ВІДМОВИ спрацювати.

import { isTooQuiet, QUIET_PEAK } from '../src/lib/audio.js';

test('беззвучний запис не йде в OpenAI', () => {
  assert.equal(isTooQuiet({ measured: true, peak: 0 }), true);
  assert.equal(isTooQuiet({ measured: true, peak: QUIET_PEAK - 0.001 }), true);
});

test('живий голос проходить', () => {
  assert.equal(isTooQuiet({ measured: true, peak: QUIET_PEAK + 0.001 }), false);
  assert.equal(isTooQuiet({ measured: true, peak: 0.4 }), false);
});

test('не зміряли рівень — тишу НЕ припускаємо', () => {
  // Без AudioContext (Safari у фоні, старі движки) хвиля не рахується, і
  // peak лишається нулем. Нуль тут означає «не знаю», а не «тихо». Якщо
  // переплутати, застосунок замкне кожного, у кого не завівся AudioContext.
  assert.equal(isTooQuiet({ measured: false, peak: 0 }), false);
  assert.equal(isTooQuiet({ peak: 0 }), false);
  assert.equal(isTooQuiet(null), false);
});

test('попереджаємо один раз — друга спроба проходить навіть тихою', () => {
  const silent = { measured: true, peak: 0 };
  assert.equal(isTooQuiet(silent, false), true);
  assert.equal(isTooQuiet(silent, true), false);
});

test('поріг лишається низьким — дешевше пустити тихе, ніж замкнути живе', () => {
  assert.ok(QUIET_PEAK <= 0.06, 'поріг піднявся — ризик відсікати живий голос');
});

// ── ШВИДКІСТЬ ДИКТОРА ───────────────────────────────────────────────
// Тестувальниця (24.10.2026): «я поки роздивлюся кілька слів, як вони
// правильно вимовляються, а вона вже закінчила абзац». Для A1 швидкість
// диктора — не косметика: від неї залежить, чи людина почує слово взагалі.

import { createBrowserTts, DEFAULT_TTS_RATE } from '../src/providers/mock.js';

test('за замовчуванням диктор читає повільніше, ніж читав', () => {
  assert.ok(DEFAULT_TTS_RATE < 0.92, 'швидкість повернулася до старої');
  assert.equal(createBrowserTts().getRate(), DEFAULT_TTS_RATE);
});

test('вибір швидкості зберігається й віддається назовні', () => {
  const seen = [];
  const tts = createBrowserTts();
  tts.onRateChange = (r) => seen.push(r);
  tts.setRate(0.6);
  assert.equal(tts.getRate(), 0.6);
  assert.deepEqual(seen, [0.6], 'app.js не дізнається про вибір — він не збережеться');
});

test('швидкість не виходить за межі, які можна слухати', () => {
  const tts = createBrowserTts();
  tts.setRate(9);   assert.ok(tts.getRate() <= 1.2);
  tts.setRate(0.01); assert.ok(tts.getRate() >= 0.5);
  tts.setRate('дурниця'); assert.equal(tts.getRate(), DEFAULT_TTS_RATE);
});


// ── Хвиля запису: справжній спектр, а не випадковість ───────────────
//
// Патерн Open UI, Shots 1126625936 (Duolingo Voice Speak Button):
// «waveform visualizer that pulses in real time with the user's voice».
// Ключове слово — waveform. Раніше в нас був один рівень гучності,
// розмазаний по смужках, плюс Math.random() на кожному кадрі: хвиля
// реагувала на гучність, але малюнок був випадковий.

import { barsFromSpectrum, speechBins, WAVE_BARS } from '../src/lib/audio.js';

test('кожна смужка хвилі — свій шматок спектра, а не одне й те саме число', () => {
  const freq = new Uint8Array(64);
  for (let i = 0; i < 16; i++) freq[i] = 220;   // низи голосні
  for (let i = 16; i < 40; i++) freq[i] = 20;   // верхи тихі
  const bars = barsFromSpectrum(freq, 40, 8);
  assert.equal(bars.length, 8);
  assert.ok(bars[0] > 0.8, 'низи мають бути високі');
  assert.ok(bars[7] < 0.35, 'верхи мають бути низькі');
  assert.ok(bars[0] > bars[7], 'малюнок має повторювати спектр');
});

test('хвиля детермінована: той самий звук — той самий малюнок', () => {
  const freq = new Uint8Array(64).map((_, i) => (i * 7) % 256);
  assert.deepEqual(barsFromSpectrum(freq, 40, 12), barsFromSpectrum(freq, 40, 12),
    'у малюнку не має бути випадковості');
});

test('тиша дає рівну лінію, а не брижі', () => {
  const bars = barsFromSpectrum(new Uint8Array(64), 40, WAVE_BARS);
  assert.deepEqual(bars, new Array(WAVE_BARS).fill(0));
});

test('порожні дані нічого не ламають', () => {
  assert.equal(barsFromSpectrum(null, 40, 5).length, 5);
  assert.deepEqual(barsFromSpectrum(new Uint8Array(0), 40, 3), [0, 0, 0]);
});

test('беремо смугу мовлення, а не весь спектр', () => {
  // 48 кГц, fftSize 512 → кошик 93.75 Гц; 4 кГц ≈ 43 кошики з 256.
  const bins = speechBins(48000, 512);
  assert.ok(bins > 30 && bins < 60, `очікував близько 43, отримав ${bins}`);
  assert.ok(bins < 256, 'вище 4 кГц саме шипіння, воно лише смикає картинку');
  assert.ok(speechBins(undefined, undefined) > 8, 'без даних беремо розумне значення');
});
