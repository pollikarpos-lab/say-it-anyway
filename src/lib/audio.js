// Запис і відтворення голосу в браузері. Жодних залежностей.
// Аудіо живе тільки в пам'яті вкладки (Blob). За замовчуванням воно
// видаляється одразу після транскрипції — див. privacy.keepAudio.

// Межа за замовчуванням. День-монолог передає свою — див. maxRecordingMs
// в уроці. Число живе поруч із текстом, який його обіцяє: інакше текст
// каже «півтори хвилини», а код обриває на шістдесятій секунді.
export const MAX_RECORDING_MS = 60_000;

export function micSupported() {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia &&
            typeof window.MediaRecorder !== 'undefined');
}

/** Причини відмови, які треба показувати по-різному. */
export const MIC_ERRORS = {
  UNSUPPORTED: 'unsupported',   // немає API (старий браузер)
  DENIED: 'denied',             // користувач або налаштування сайту заборонили
  EMBEDDED: 'embedded',         // сторінка у вбудованому вікні, яке не передає дозвіл
  NOTFOUND: 'notfound',         // немає мікрофона
  OTHER: 'other',
};

/** Сторінка відкрита всередині чужого вікна (прев'ю, артефакт, вбудований блок). */
export function inEmbeddedFrame() {
  try { return window.self !== window.top; }
  catch { return true; }   // доступ до window.top кинув виняток — значить, рамка чужа
}

/**
 * Чи рамка точно не передає дозвіл на мікрофон.
 * true / false там, де браузер дає це спитати; null — невідомо (Safari).
 */
export function framePolicyBlocksMic() {
  try {
    const fp = document.featurePolicy || document.permissionsPolicy;
    if (fp && typeof fp.allowsFeature === 'function') return !fp.allowsFeature('microphone');
  } catch {}
  return null;
}

export function classifyMicError(err) {
  if (!err) return MIC_ERRORS.OTHER;
  const n = err.name || '';
  if (n === 'NotAllowedError' || n === 'SecurityError' || n === 'PermissionDeniedError') {
    // Та сама помилка означає дві різні речі. Якщо сторінка у вбудованому
    // вікні, найімовірніше заборонила саме рамка, а не людина: системного
    // запиту при цьому не було, і в налаштуваннях Safari цього не змінити.
    // Відправляти людину в налаштування сайту в такому разі — це відправляти
    // її туди, де вона нічого не знайде.
    const blocked = framePolicyBlocksMic();
    if (blocked === true) return MIC_ERRORS.EMBEDDED;
    if (blocked === false) return MIC_ERRORS.DENIED;   // рамка дозвіл передає — отже, відхилила людина
    return inEmbeddedFrame() ? MIC_ERRORS.EMBEDDED : MIC_ERRORS.DENIED;
  }
  if (n === 'NotFoundError' || n === 'DevicesNotFoundError' || n === 'OverconstrainedError') return MIC_ERRORS.NOTFOUND;
  if (n === 'NotSupportedError' || n === 'TypeError') {
    return inEmbeddedFrame() ? MIC_ERRORS.EMBEDDED : MIC_ERRORS.UNSUPPORTED;
  }
  return MIC_ERRORS.OTHER;
}

function pickMime() {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  for (const c of candidates) { if (MediaRecorder.isTypeSupported(c)) return c; }
  return '';
}

/**
 * Створює рекордер. onLevel(0..1) — для хвилі, onTick(ms) — для таймера.
 */
// Нижче цього найгучнішого кадру запис майже напевно беззвучний. Поріг
// свідомо низький: пропустити тихий, але справжній голос — дешевше, ніж
// замкнути людину на екрані запису через власну підозру.
export const QUIET_PEAK = 0.045;

/**
 * Чи вважати запис беззвучним — і НЕ витрачати на нього запит в OpenAI.
 *
 * У статистиці stt_empty траплявся чотири рази: кожен — витрачений запит
 * і холодне «у записі не почуто мовлення» вже ПІСЛЯ очікування. Рівень ми
 * і так міряємо для хвилі, тож тут це видно одразу й безкоштовно.
 *
 * Два правила важливіші за саму перевірку:
 *  1. measured false — міряти було нічим (немає AudioContext), і тоді
 *     тишу ЗАБОРОНЕНО припускати.
 *  2. Попереджаємо один раз. Другу спробу пускаємо навіть тихою: тихий
 *     голос — не підстава не пустити людину далі.
 */
export function isTooQuiet(out, alreadyWarned = false, threshold = QUIET_PEAK) {
  if (alreadyWarned) return false;
  if (!out || !out.measured) return false;
  return Number(out.peak) < threshold;
}

/**
 * Смужки хвилі зі справжнього спектра голосу.
 *
 * ПАТЕРН OPEN UI, Shots 1126625936 (Duolingo Voice Speak Button):
 * «waveform audio visualizer that pulses in real time with the user's
 * voice». Ключове слово — waveform. Раніше в нас був один рівень
 * гучності, розмазаний по двадцяти одній смужці з Math.random() на
 * кожному кадрі: хвиля реагувала на гучність, але малюнок був
 * випадковий. Тепер кожна смужка — свій шматок спектра, тож людина
 * бачить саме СВІЙ голос.
 *
 * Беремо смугу мовлення, приблизно до 4 кГц: вище там шипіння, яке
 * тільки смикає картинку.
 *
 * @param {Uint8Array} freq — дані getByteFrequencyData
 * @param {number} topBin  — скільки перших кошиків брати
 * @param {number} count   — скільки смужок намалювати
 * @returns {number[]} значення 0..1
 */
export function barsFromSpectrum(freq, topBin, count) {
  const n = Math.max(1, count | 0);
  const top = Math.max(1, Math.min(freq ? freq.length : 0, topBin | 0));
  const out = new Array(n).fill(0);
  if (!freq || !freq.length) return out;
  const per = top / n;
  for (let i = 0; i < n; i++) {
    const from = Math.floor(i * per);
    const to = Math.max(from + 1, Math.floor((i + 1) * per));
    let sum = 0;
    for (let j = from; j < to && j < top; j++) sum += freq[j];
    // Корінь розтягує тихі звуки: без нього видно лише голосні.
    out[i] = Math.min(1, Math.sqrt((sum / (to - from)) / 255));
  }
  return out;
}

/** Скільки кошиків спектра припадає на смугу мовлення. */
export function speechBins(sampleRate, fftSize, topHz = 4000) {
  const width = (Number(sampleRate) || 48000) / (Number(fftSize) || 512);
  return Math.max(8, Math.round(topHz / width));
}

/** Скільки смужок малює хвиля запису. Екран бере це число звідси. */
export const WAVE_BARS = 21;

export function createRecorder({ onLevel, onWave, onTick, onAutoStop, maxMs = MAX_RECORDING_MS } = {}) {
  let stream = null, rec = null, chunks = [], startedAt = 0, raf = 0, timer = 0;
  let ctx = null, analyser = null, data = null, freq = null, stopped = false;
  let peak = 0, measured = false;

  async function start() {
    if (!micSupported()) { const e = new Error('unsupported'); e.name = 'NotSupportedError'; throw e; }
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    const mime = pickMime();
    rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    chunks = []; stopped = false; peak = 0; measured = false;
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    // Свідомо БЕЗ timeslice. Шматки нам не потрібні — блоб збирається один
    // раз на stop(). А Safari пише mp4 фрагментами, і нарізка timeslice там
    // історично давала непрогравані записи. Немає нарізки — немає класу
    // помилок, яких ми все одно не змогли б відтворити в Chromium.
    rec.start();
    startedAt = Date.now();

    // рівень сигналу для хвилі
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        ctx = new AC();
        // Safari створює AudioContext у стані suspended, якщо жест користувача
        // «згорів» на await getUserMedia вище. Без resume() хвиля просто стоїть.
        if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
          ctx.resume().catch(() => {});
        }
        const src = ctx.createMediaStreamSource(stream);
        analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        data = new Uint8Array(analyser.frequencyBinCount);
        freq = new Uint8Array(analyser.frequencyBinCount);
        const topBin = speechBins(ctx.sampleRate, analyser.fftSize);
        src.connect(analyser);
        const loop = () => {
          if (!analyser) return;
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
          const lv = Math.min(1, Math.sqrt(sum / data.length) * 3.2);
          if (lv > peak) peak = lv;
          measured = true;
          onLevel && onLevel(lv);
          // Малюнок хвилі — зі справжнього спектра, а не з одного числа.
          if (onWave) {
            analyser.getByteFrequencyData(freq);
            onWave(barsFromSpectrum(freq, topBin, WAVE_BARS));
          }
          raf = requestAnimationFrame(loop);
        };
        loop();
      }
    } catch { /* хвиля — прикраса, без неї запис працює */ }

    timer = setInterval(() => {
      const ms = Date.now() - startedAt;
      onTick && onTick(ms);
      if (ms >= maxMs && !stopped) { stopped = true; onAutoStop && onAutoStop(); }
    }, 100);
  }

  function stop() {
    return new Promise((resolve) => {
      if (!rec) return resolve(null);
      const finish = () => {
        cleanup();
        const type = rec.mimeType || 'audio/webm';
        const blob = new Blob(chunks, { type });
        resolve({
          blob, durationMs: Math.min(Date.now() - startedAt, maxMs), mime: type,
          // peak — найгучніший кадр за весь запис. measured каже, чи ми взагалі
          // мали чим його зміряти: без AudioContext рівня немає, і тоді тишу
          // ЗАБОРОНЕНО припускати — інакше запобіжник замкне живу людину.
          peak, measured,
        });
      };
      if (rec.state === 'inactive') finish();
      else { rec.onstop = finish; try { rec.stop(); } catch { finish(); } }
    });
  }

  function cleanup() {
    clearInterval(timer); timer = 0;
    cancelAnimationFrame(raf); raf = 0;
    analyser = null; data = null;
    if (ctx) { try { ctx.close(); } catch {} ctx = null; }
    if (stream) { stream.getTracks().forEach(t => { try { t.stop(); } catch {} }); stream = null; }
  }

  return { start, stop, cleanup, get elapsed() { return startedAt ? Date.now() - startedAt : 0; } };
}

/** Простий плеєр для Blob або URL, з колбеком прогресу. */
export function createPlayer() {
  let el = null, url = null;
  function load(src) {
    unload();
    el = new Audio();
    if (src instanceof Blob) { url = URL.createObjectURL(src); el.src = url; }
    else el.src = src;
    el.preload = 'metadata';
    return el;
  }
  function unload() {
    if (el) { try { el.pause(); } catch {} el = null; }
    if (url) { URL.revokeObjectURL(url); url = null; }
  }
  return { load, unload, get el() { return el; } };
}

export function fmtTime(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(1, '0')}:${String(s % 60).padStart(2, '0')}`;
}
