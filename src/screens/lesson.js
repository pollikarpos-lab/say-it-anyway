import { h, icon } from '../lib/dom.js';
import {
  topbar, steps, actionbar, primaryBtn, thoughtPair,
  scriptureLayer, humanLayer, youLayer, analysisLayer,
  ttsPlayer, blobPlayer, mockBadge,
} from '../app/ui.js';
import { getPassage, TRANSLATIONS } from '../content/scripture.js';
import { KIND_LABEL } from '../providers/types.js';
import { createRecorder, classifyMicError, MIC_ERRORS, micSupported, fmtTime, MAX_RECORDING_MS, isTooQuiet, WAVE_BARS } from '../lib/audio.js';
import { detectCrisis, filterAiOutput } from '../lib/safety.js';
import { track } from '../lib/analytics.js';

export function stepsOf(lesson) { return lesson.steps; }
const barStepsOf = (lesson) => lesson.steps.filter(s => s !== 'processing');

export function LessonScreen(ctx) {
  const { ls, mode, lesson: L } = ctx;
  const SEQ = L.steps;
  const step = SEQ[ls.step];
  const passage = getPassage(L.passageId);
  const BAR = barStepsOf(L);
  const barIndex = Math.max(0, BAR.indexOf(step));

  const frame = (...kids) => h('.screen',
    topbar({
      onBack: ls.step > 0 && step !== 'processing' ? () => ctx.goStep(ls.step - 1) : ctx.onExit,
      title: `День ${L.day} · ${L.title}`,
      right: h('button.iconbtn', { type: 'button', onclick: ctx.onExit, 'aria-label': 'Вийти з уроку' }, '✕'),
    }),
    step === 'processing' ? null : steps(BAR.length, barIndex),
    ...kids,
  );

  const next = () => ctx.goStep(ls.step + 1);
  const page = (content, bar) => frame(h('.flow.pad-bottom', h('.wrap', ...content)), bar);

  switch (step) {

    case 'intro':
      return page([
        h('p.eyebrow', { style: { marginTop: '18px' } }, 'Сьогодні'),
        h('h1', { style: { fontSize: '2rem' } }, L.title),
        h('p.lead', L.intro[mode] || L.intro.open),
        // Пригадування — ПЕРЕД планом уроку: це єдина дія на цьому
        // екрані, а план можна прочитати й після неї.
        recallCard(ctx),
        h('.card', { style: { marginTop: '20px' } },
          h('p.eyebrow', 'Що буде далі'),
          ...planOf(L).map(t => h('.used',
            h('.used__mark', { style: { color: 'var(--sage)' } }, '·'),
            h('span', { style: { fontWeight: 400, fontSize: '.92rem' } }, t))),
        ),
        h('p.caption',
          L.kind === 'shadowing' ? 'Приблизно 6 хвилин. Можна зупинитися будь-коли — прогрес збережеться.'
          : L.kind === 'monologue' ? 'Приблизно 12 хвилин — сьогодні відповідь довша. Можна зупинитися будь-коли.'
          : 'Приблизно 9 хвилин. Можна зупинитися будь-коли — прогрес збережеться.'),
      ], actionbar(primaryBtn('Почати', next, { arrow: '→' })));

    case 'question':
      return page([
        h('.card.card--lift', { style: { marginTop: '26px', padding: '28px 22px' } },
          h('p.eyebrow', 'Запитання дня'),
          h('h2', { style: { fontSize: '1.68rem', marginBottom: '14px' } }, L.lifeQuestion),
          h('p.muted', { style: { marginBottom: 0 } }, L.lifeQuestionNote),
        ),
        h('p.caption.center', { style: { marginTop: '20px' } },
          L.kind === 'shadowing'
            ? 'Сьогодні відповідати не треба. Просто тримай це десь поруч.'
            : 'Поки що нічого не треба казати. Потримай це в голові — повернемося за кілька хвилин.'),
      ], actionbar(primaryBtn('Далі', next, { arrow: '→' })));

    case 'scripture-uk':
      return page([
        h('p.eyebrow', { style: { marginTop: '18px' } }, 'Уривок'),
        scriptureLayer({
          title: 'Українською',
          verses: passage.uk.verses, refUk: passage.refUk,
          translation: TRANSLATIONS[passage.uk.translation],
          status: passage.uk.status, verifiedAgainst: passage.uk.verifiedAgainst,
          note: passage.uk.verifiedNote,
        }),
      ], actionbar(primaryBtn('Тепер англійською', next, { arrow: '→' })));

    case 'scripture-en':
      return page([
        h('p.eyebrow', { style: { marginTop: '18px' } }, 'Той самий уривок'),
        scriptureLayer({
          title: 'English',
          verses: passage.en.verses, refUk: passage.refEn,
          translation: TRANSLATIONS[passage.en.translation],
          status: passage.en.status, verifiedAgainst: passage.en.verifiedAgainst,
          note: passage.en.verifiedNote,
        }),
        ttsPlayer(ctx.tts, passage.en.verses.map(v => v.text).join(' '), {
          title: 'Слухати англійською', sub: 'Повільніше за звичайну мову',
        }),
        h('p.caption', 'Синхронного підсвічування слів у цій версії ще немає.'),
      ], actionbar(primaryBtn('Далі', next, { arrow: '→' })));

    case 'context':
      return page([
        h('p.eyebrow', { style: { marginTop: '18px' } }, 'Звідки це'),
        humanLayer(passage.context),
        h('p.caption', 'Цей коментар написала людина-редактор. Це не Писання і не текст, згенерований помічником.'),
      ], actionbar(primaryBtn('Далі', next, { arrow: '→' })));

    case 'phrases':
      return page([
        h('p.eyebrow', { style: { marginTop: '18px' } }, 'Три живі конструкції'),
        h('h2', 'Так кажуть ', h('em', 'у розмові.')),
        h('p.muted', { style: { marginBottom: '14px' } },
          'Біблійна англійська і жива англійська — різні речі, тому конструкції беремо з сучасної мови.'),
        // Сказати прямо, у чому гра. Без цього рядка людина проходить
        // тиждень, не дізнавшись, що від неї чогось чекали.
        h('.card', { style: { marginBottom: '18px', borderColor: 'var(--sage)' } },
          h('p.tiny', { style: { marginBottom: 0 } },
            h('b', 'Коли будеш говорити — спробуй вжити хоч одну з них.'),
            ' Не обов’язково всі три. Саме їх ми потім відмітимо у твоїй відповіді — і вони ж будуть перед очима на екрані запису.')),
        ...L.targets.map(t => h('.phrase',
          h('.phrase__row',
            h('.phrase__en', t.en),
            ctx.tts.available() ? speakBtn(ctx, t.en) : null,
          ),
          h('.phrase__uk', t.uk),
          h('.phrase__note', t.note),
          h('.phrase__note', { style: { opacity: .85 } }, h('i', t.example)),
        )),
      ], actionbar(primaryBtn('Далі', next, { arrow: '→' })));

    case 'sample':
      return page([
        h('p.eyebrow', { style: { marginTop: '18px' } }, 'Приклад'),
        h('h2', 'Як може ', h('em', 'звучати відповідь.')),
        h('p.muted', { style: { marginBottom: '16px' } }, `Рівень ${L.sampleAnswer.level}. ${L.sampleAnswer.note}`),
        h('.card', h('p', { style: { marginBottom: 0, fontFamily: 'var(--font-serif)', fontSize: '1.12rem', lineHeight: 1.55 } },
          L.sampleAnswer.text)),
        ctx.tts.available() ? ttsPlayer(ctx.tts, L.sampleAnswer.text, { title: 'Послухати приклад' }) : null,
        h('p.caption', 'Не переказуй цей приклад. Він тут лише щоб показати обсяг.'),
      ], actionbar(primaryBtn('Я готовий відповідати', next, { arrow: '→' })));

    case 'template':
      return templateStep(ctx, page, next);

    case 'consent':
      return consentStep(ctx, page, next);

    case 'shadow':
      return shadowStep(ctx, frame, next);

    case 'record':
      return recordStep(ctx, frame);

    case 'review':
      return reviewStep(ctx, page);

    case 'processing': {
      const wave = h('.wave', { style: { marginBottom: '16px' } },
        ...Array.from({ length: 14 }, (_, i) => h('i', {
          style: {
            height: (6 + Math.abs(Math.sin(i)) * 22) + 'px',
            animation: `eq 900ms ${i * 0.06}s ease-in-out infinite alternate`,
          },
        })));
      return frame(h('.flow', h('.wrap',
        h('.card', { style: { marginTop: '26dvh', textAlign: 'center', padding: '32px 22px' } },
          wave,
          h('h3', 'Розбираю твою відповідь'),
          h('p.caption', { style: { marginBottom: 0 } }, ls.processingNote || 'Кілька секунд…'),
        ))));
    }

    case 'transcript':
      return transcriptStep(ctx, page);

    case 'corrections':
      return correctionsStep(ctx, page, next);

    case 'improved':
      return improvedStep(ctx, page, next);

    case 'save-phrase':
      return savePhraseStep(ctx, page, next);

    case 'complete':
      return completeStep(ctx, page);

    default:
      return page([h('p', 'Невідомий крок.')], actionbar(
        h('button.btn.btn--ghost.btn--center', { type: 'button', onclick: ctx.onExit }, 'На головну')));
  }
}

/* ---------------- дрібні помічники ---------------- */

function planOf(L) {
  if (L.kind === 'shadowing') return [
    'Уривок українською та англійською, з аудіо',
    'Три короткі фрази, які легко сказати',
    'Ти слухаєш і повторюєш уголос — без розбору й оцінки',
  ];
  if (L.kind === 'monologue') return [
    'Уривок українською та англійською, з аудіо',
    'Три конструкції, якими зв\'язують розповідь',
    'Монолог 60–90 секунд — найдовша відповідь маршруту',
    'Порівняння з твоєю відповіддю в день 3',
  ];
  if (L.kind === 'template') return [
    'Уривок українською та англійською, з аудіо',
    'Три конструкції для живої розмови',
    'Ти збираєш власне речення з рамки і промовляєш його',
    'Максимум три підказки з поясненням українською',
  ];
  return [
    'Уривок українською та англійською, з аудіо',
    'Три конструкції, які справді вживають у розмові',
    'Твоя власна відповідь уголос — до 60 секунд',
    'Максимум три підказки й пояснення українською',
  ];
}

/**
 * «Згадай фразу» — відкладене пригадування на початку уроку.
 *
 * РАНІШЕ ТУТ БУЛО ІНШЕ: показували збережену фразу англійською й
 * писали «скажи це вголос». Людина читала готовий текст. Читання — не
 * пригадування, а вся доказова база стосується саме пригадування:
 * метааналіз 122 експериментів дає d = 0,40, і тільки тоді, коли
 * відповідь треба дістати з пам'яті, а не побачити.
 *
 * Тому тепер спершу українське значення, потім спроба, і лише після
 * неї — англійська. Розклад і підрахунок — у lib/recall.js.
 *
 * Пригадування не подовжує урок: одна картка на початку, і її можна
 * пропустити одним дотиком.
 */
function recallCard(ctx) {
  const r = ctx.recall;
  if (!r || !r.cards || !r.cards.length) return null;
  const card = r.cards[0];
  const open = ctx.ls.recallOpen === card.key;

  return h('.card', { style: { background: 'var(--surface-2)' } },
    h('p.eyebrow', card.isNew ? 'Згадай фразу' : `Повертається з дня ${card.day}`),
    h('p', { style: { margin: '4px 0 0', fontSize: '1.1rem', fontWeight: 560 } }, card.uk),

    open
      ? h('div.reveal-rise',
          h('.phrase__row', { style: { marginTop: '12px' } },
            h('p', { style: { flex: 1, margin: 0, fontFamily: 'var(--font-serif)', fontSize: '1.12rem' } },
              card.en),
            ctx.tts.available() ? speakBtn(ctx, card.en) : null,
          ),
          h('p.caption', { style: { marginTop: '10px' } }, 'Чесно: згадав сам чи побачив уперше?'),
          h('button.btn.btn--ghost.btn--center', {
            type: 'button', style: { marginBottom: '8px' },
            onclick: () => { ctx.ls.recallOpen = null; r.answer(card.key, true); },
          }, 'Згадав сам'),
          h('button.btn.btn--quiet', {
            type: 'button',
            onclick: () => { ctx.ls.recallOpen = null; r.answer(card.key, false); },
          }, 'Не згадав — хай повернеться'),
        )
      : h('div',
          h('p.caption', { style: { marginTop: '8px' } },
            'Спробуй сказати це англійською вголос. Тоді перевір себе.'),
          h('button.btn.btn--ghost.btn--center', {
            type: 'button',
            onclick: () => { ctx.ls.recallOpen = card.key; ctx.rerender(); },
          }, 'Показати відповідь'),
        ),
  );
}

function speakBtn(ctx, text, size = 17) {
  const b = h('button.speak', { type: 'button', 'aria-label': 'Прослухати: ' + text }, icon('speak', size));
  b.addEventListener('click', () => {
    b.classList.add('is-on');
    b.replaceChildren(h('.eq', h('i'), h('i'), h('i'), h('i')));
    ctx.tts.speak(text, { onend: () => { b.classList.remove('is-on'); b.replaceChildren(icon('speak', size)); } });
  });
  return b;
}

const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9' ]/gi, '').replace(/\s+/g, ' ').trim();

/* ---------------- КРОК: рамка речення (день 2) ---------------- */

function templateStep(ctx, page, next) {
  const T = ctx.lesson.template;
  const sel = ctx.ls.templateSlots || (ctx.ls.templateSlots = {});

  const sentence = () => T.frame.map(part =>
    part.type === 'text' ? part.value : (sel[part.id] ? sel[part.id].en : '…')).join('');

  const ready = T.frame.filter(p => p.type === 'slot').every(p => sel[p.id]);

  const preview = h('.thought.thought--improved', { style: { marginBottom: '18px' } },
    h('small', 'Твоє речення'),
    h('p.thought__text', sentence()),
  );

  const slotGroup = (slotId) => {
    const cfg = T.slots[slotId];
    return h('div', { style: { marginBottom: '18px' } },
      h('p.eyebrow', cfg.label),
      h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px' } },
        ...cfg.options.map(o => {
          const on = sel[slotId] && sel[slotId].en === o.en;
          return h('button.chip' + (on ? '.is-on' : ''), {
            type: 'button', 'aria-pressed': on ? 'true' : 'false',
            onclick: () => { sel[slotId] = o; ctx.rerender(); },
          }, h('b', o.en), h('span', o.uk));
        }),
      ),
    );
  };

  return page([
    h('p.eyebrow', { style: { marginTop: '18px' } }, 'Рамка'),
    h('h2', 'Збери ', h('em', 'своє речення.')),
    h('p.muted', { style: { marginBottom: '20px' } }, T.lead),
    preview,
    // Слоти беремо з самої рамки, а не списком імен: у кожного маршруту
    // свій день 2 зі своїми id слотів. Жорстко вписані 'feel' і 'do' з
    // першого маршруту означали, що в другому не малювався ЖОДЕН варіант —
    // людина впиралася в екран із «…» і назавжди заблокованою кнопкою.
    ...T.frame.filter(p => p.type === 'slot').map(p => slotGroup(p.id)),
    h('p.caption', T.hint),
  ], actionbar(
    primaryBtn('Це моє речення', () => { ctx.setTemplateSentence(sentence()); next(); },
      { arrow: '→', disabled: !ready }),
    !ready ? h('p.caption.center', { style: { margin: '6px 0 0' } }, 'Обери по одному варіанту в кожному рядку') : null,
  ));
}

/* ---------------- КРОК: повторення за диктором (день 1) ---------------- */

function shadowStep(ctx, frame, next) {
  const L = ctx.lesson;
  const S = L.shadow;
  const ls = ctx.ls;
  const i = ls.shadowIndex || 0;
  const item = S.items[i];
  const done = ls.shadowDone || (ls.shadowDone = []);
  const rec = ls.shadowRec || (ls.shadowRec = {});

  let recorder = null, recording = false;
  const hint = h('p.caption.center', { style: { minHeight: '20px', marginBottom: 0 } },
    rec[item.id] ? S.doneLine : 'Спершу послухай, потім натисни мікрофон.');
  let micBtn;

  async function stop() {
    if (!recorder || !recording) return;
    recording = false;
    const out = await recorder.stop();
    if (out && out.blob && out.blob.size > 300) {
      rec[item.id] = { blob: out.blob, durationMs: out.durationMs };
      if (!done.includes(item.id)) done.push(item.id);
      ls.shadowMs = (ls.shadowMs || 0) + out.durationMs;
    }
    ctx.rerender();
  }

  async function start() {
    try {
      recorder = createRecorder({ onAutoStop: stop });
      await recorder.start();
      track('microphone_permission_granted');
      track('voice_recording_started', { day: L.day });
      recording = true;
      micBtn.classList.add('is-recording');
      micBtn.replaceChildren(icon('stop', 30));
      hint.textContent = 'Говори… Натисни ще раз, коли скажеш.';
    } catch (err) {
      const kind = classifyMicError(err);
      track('microphone_permission_denied', { reason: kind });
      ctx.setMicError(kind);
    }
  }

  micBtn = h('button.mic', {
    type: 'button', style: { width: '88px', height: '88px' },
    'aria-label': 'Повторити вголос',
    onclick: () => (recording ? stop() : start()),
  }, icon('mic', 32));

  const hasRec = !!rec[item.id];

  return frame(h('.flow.pad-bottom', h('.wrap',
    h('p.eyebrow.eyebrow--plain', { style: { marginTop: '18px' } }, `Фраза ${i + 1} з ${S.items.length}`),
    h('h2', 'Слухай ', h('em', 'і повторюй.')),
    h('p.muted', { style: { marginBottom: '18px' } }, S.lead),

    h('.card.card--lift', { style: { padding: '24px 20px' } },
      h('p', { style: { fontFamily: 'var(--font-serif)', fontSize: '1.5rem', lineHeight: 1.35, letterSpacing: '-.02em', marginBottom: '6px' } },
        item.text),
      h('p.muted', { style: { marginBottom: '16px' } }, item.uk),
      ctx.tts.available()
        ? ttsPlayer(ctx.tts, item.text, { title: 'Послухати', sub: 'Повільно, з паузами', compact: true })
        : h('p.caption', 'Озвучення недоступне в цьому браузері — прочитай уголос сам.'),
      h('.recorder', { style: { gap: '12px' } }, micBtn),
      hint,
      hasRec ? blobPlayer(rec[item.id].blob, {
        title: 'Як це прозвучало в тебе', durationMs: rec[item.id].durationMs,
      }) : null,
    ),

    ls.micError ? micErrorCard(ls.micError, ctx, { shadow: true }) : null,

    h('.route-dots', { style: { marginTop: '16px' } },
      ...S.items.map((it, k) => h('i' + (done.includes(it.id) ? '.on' : k === i ? '.now' : '')))),
    h('p.caption.center', { style: { marginTop: '8px' } },
      'Цей запис нікуди не надсилається — навіть у демо-розпізнавання. Він лишається у вкладці.'),
  )),
  actionbar(
    // Поки фразу не сказано, головна дія — мікрофон. Кнопка «пропустити»
    // навмисно тиха, щоб не запрошувати пропускати.
    i < S.items.length - 1
      ? (hasRec
          ? primaryBtn('Наступна фраза',
              () => { ls.shadowIndex = i + 1; ls.micError = null; ctx.rerender(); }, { arrow: '→' })
          : h('button.btn.btn--quiet', { type: 'button',
              onclick: () => { ls.shadowIndex = i + 1; ls.micError = null; ctx.rerender(); } },
              'Пропустити цю фразу'))
      : (done.length
          ? primaryBtn('Завершити', next, { arrow: '→' })
          : h('button.btn.btn--quiet', { type: 'button', onclick: next }, 'Завершити без запису')),
    i > 0 ? h('button.btn.btn--quiet', { type: 'button',
      onclick: () => { ls.shadowIndex = i - 1; ctx.rerender(); } }, 'Попередня фраза') : null,
  ));
}

/* ---------------- решта кроків ---------------- */

function consentStep(ctx, page, next) {
  const shadowOnly = ctx.lesson.kind === 'shadowing';
  return page([
    h('p.eyebrow', { style: { marginTop: '18px' } }, 'Перед записом'),
    h('h2', 'Що станеться ', h('em', 'з твоїм голосом.')),
    h('.card',
      h('.kv', h('span', 'Що обробляється'), h('b', shadowOnly ? 'Нічого' : 'Аудіо твоєї відповіді')),
      h('.kv', h('span', 'Навіщо'), h('b', shadowOnly ? 'Щоб ти почув себе' : 'Текст і мовний розбір')),
      h('.kv', h('span', 'Куди надсилається'),
        h('b', shadowOnly ? 'Нікуди' : (ctx.providerMode === 'mock' ? 'Нікуди' : 'На сервер застосунку'))),
      h('.kv', h('span', 'Чи зберігається аудіо'), h('b', 'Ні')),
      h('.kv', h('span', 'Де живе запис'), h('b', 'Лише у вкладці браузера')),
    ),
    shadowOnly
      ? h('p', { style: { fontSize: '.92rem' } },
          h('b', 'Сьогодні аудіо не покидає твій телефон узагалі. '),
          'Воно не йде ні на сервер, ні в розпізнавання. Ти просто чуєш себе — і все.')
      : h('ul.list.tiny',
          h('li', 'Оригінальне аудіо видаляється одразу після транскрипції.'),
          h('li', 'Текст твоєї відповіді не потрапляє в аналітику й не пишеться в технічні логи.'),
          h('li', 'Ти можеш видалити запис або всі свої дані будь-коли — у налаштуваннях.'),
          h('li', 'Ми не заявляємо про шифрування: у цій версії воно не реалізоване й не перевірене.'),
        ),
    h('p.caption', shadowOnly
      ? 'Якщо мікрофона немає — урок можна просто дочитати, фрази прочитаєш уголос сам.'
      : 'Можна пройти урок і без мікрофона — текстом. Кнопка буде на наступному екрані.'),
    pronunciationNote(true),
  ], actionbar(
    primaryBtn('Згоден, далі', () => { ctx.acceptConsent(); track('consent_accepted', { day: ctx.lesson.day }); next(); }, { arrow: '→' }),
    shadowOnly ? null : h('button.btn.btn--quiet', { type: 'button', onclick: () => ctx.useTextMode() },
      'Не хочу записувати голос — пройду текстом'),
  ));
}

function recordStep(ctx, frame) {
  const ls = ctx.ls;
  const L = ctx.lesson;
  if (ls.textMode) return textInputStep(ctx, frame);

  let recorder = null, recording = false;
  let quietTries = 0;
  const bars = Array.from({ length: WAVE_BARS }, () => h('i'));
  // Межа береться з уроку ДО того, як намалювати таймер. Раніше тут стояло
  // жорстке «/ 1:00», а справжня межа підставлялася тільки першим тіком
  // запису — тобто день-монолог обіцяв півтори хвилини в тексті й показував
  // «0:00 / 1:00» на екрані, доки людина не натисне мікрофон. Обіцянка і
  // цифра на екрані мусять збігатися з першої секунди.
  const maxMs = L.maxRecordingMs || MAX_RECORDING_MS;
  const timerEl = h('.timer', '0:00', h('small', ' / ' + fmtTime(maxMs)));
  const limitFill = h('i');
  const hint = h('p.caption.center', { style: { minHeight: '20px', marginBottom: 0 } },
    'Натисни й говори. Можна зупинити раніше.');
  let micBtn;

  // Хвиля малюється зі СПРАВЖНЬОГО спектра голосу: кожна смужка — свій
  // шматок смуги мовлення. Раніше тут був один рівень гучності,
  // розмазаний по смужках, плюс Math.random() на кожному кадрі —
  // картинка реагувала на гучність, але була випадкова. Тепер людина
  // бачить саме свій голос. Патерн Open UI, Shots 1126625936.
  const setWave = (vals) => {
    for (let i = 0; i < bars.length; i++) {
      const v = vals && vals[i] != null ? vals[i] : 0;
      bars[i].style.height = Math.min(38, 5 + v * 33) + 'px';
      bars[i].style.opacity = String(0.4 + Math.min(1, v) * 0.6);
    }
  };
  const setLevel = (v) => { if (!v) setWave(null); };
  const setTime = (ms) => {
    timerEl.replaceChildren(document.createTextNode(fmtTime(ms)),
      h('small', ' / ' + fmtTime(maxMs)));
    limitFill.style.width = Math.min(100, (ms / maxMs) * 100) + '%';
  };

  async function stop() {
    if (!recorder || !recording) return;
    recording = false;
    micBtn.classList.remove('is-recording');
    micBtn.replaceChildren(icon('mic', 38));
    const out = await recorder.stop();
    setLevel(0);
    if (!out || !out.blob || out.blob.size < 512) {
      hint.textContent = 'Запис вийшов порожній. Спробуй ще раз — говори ближче до мікрофона.';
      return;
    }
    // Саме правило — і причини до нього — живуть у lib/audio.js.
    if (isTooQuiet(out, quietTries > 0)) {
      quietTries++;
      track('recording_too_quiet', { day: ls.day });
      hint.textContent = 'Схоже, мікрофон майже нічого не почув. Спробуй ще раз — ближче до рота, і говори вголос.';
      return;
    }
    ctx.setRecording(out.blob, out.durationMs);
  }

  async function start() {
    hint.textContent = '';
    try {
      recorder = createRecorder({
        onLevel: setLevel, onWave: setWave, onTick: setTime, maxMs,
        onAutoStop: () => { hint.textContent = 'Час вийшов — запис зупинено.'; stop(); },
      });
      await recorder.start();
      track('microphone_permission_granted');
      track('voice_recording_started', { day: L.day });
      recording = true;
      micBtn.classList.add('is-recording');
      micBtn.replaceChildren(icon('stop', 34));
      hint.textContent = 'Говорю… Натисни ще раз, щоб зупинити.';
    } catch (err) {
      const kind = classifyMicError(err);
      track('microphone_permission_denied', { reason: kind });
      ctx.setMicError(kind);
    }
  }

  micBtn = h('button.mic', {
    type: 'button', 'aria-label': 'Записати відповідь',
    onclick: () => (recording ? stop() : start()),
  }, icon('mic', 38));

  const sentence = ls.templateSentence;

  return frame(h('.flow.pad-bottom', h('.wrap',
    h('p.eyebrow', { style: { marginTop: '18px' } }, sentence ? 'Скажи це вголос' : 'Твоя черга'),
    sentence
      ? h('.thought.thought--improved', { style: { marginBottom: '16px' } },
          h('small', 'Твоє речення'), h('p.thought__text', sentence))
      : h('h2', { style: { fontSize: '1.42rem' } }, L.lifeQuestion),
    h('p.muted', { style: { marginBottom: '10px' } }, (L.voicePrompt && (L.voicePrompt[ctx.mode] || L.voicePrompt.open)) || ''),

    // КОНСТРУКЦІЇ СТОЯТЬ ТУТ, А НЕ ТРЬОМА ЕКРАНАМИ РАНІШЕ.
    // Тестувальниця (24.10.2026) пройшла тиждень і аж у кінці зрозуміла,
    // що конструкції треба було спробувати вжити — доти будувала речення
    // з того, що вже вміла. Отже галочки міряли не поступ, а наявний
    // запас, а головна обіцянка продукту до неї просто не дійшла.
    //
    // Це ЗАПРОШЕННЯ, не вимога: дні 3–7 існують саме для своїх слів, і
    // перетворювати їх на підстановку в шаблон не можна.
    // Картка свідомо ЩІЛЬНА. Виштовхнути мікрофон за межу екрана було б
    // гіршою поломкою, ніж та, яку ця картка лікує: шукати кнопку запису
    // доводиться кожному, а конструкції пропустив один. Тримаємо кнопку на
    // першому екрані навіть на 667px заввишки — це перевіряє наскрізний тест.
    (L.targets && L.targets.length) ? h('.card', { style: { marginBottom: '10px', padding: '12px 16px' } },
      h('p.eyebrow', { style: { marginBottom: '7px' } }, 'Спробуй вжити хоч одну'),
      ...L.targets.map(t => h('p.tiny', { style: { marginBottom: '4px', lineHeight: 1.45 } },
        h('b', { style: { fontFamily: 'var(--font-serif)', fontWeight: 500 } }, t.en),
        h('span', { style: { opacity: .7 } }, ' — ' + t.uk))),
      h('p.caption', { style: { marginTop: '8px', marginBottom: 0 } },
        'Не обов’язково. Своїми словами — головне.'),
    ) : null,

    h('.card.card--lift', { style: { padding: '18px 18px 22px' } },
      h('.recorder', h('.wave', ...bars), micBtn, timerEl, h('.limitbar', limitFill)),
      hint,
    ),

    ls.micError ? micErrorCard(ls.micError, ctx) : null,

    sentence ? null : h('details', { style: { marginTop: '4px' } },
      h('summary.caption', { style: { cursor: 'pointer', padding: '9px 0' } }, 'Підказка: з чого почати'),
      h('p.caption', { style: { marginTop: '4px' } },
        'Почни просто: “This week I\'m worried about…”. Далі — чому. Потім — що ти з цим робиш. Три речення.'),
    ),

    h('button.btn.btn--quiet', { type: 'button', onclick: () => ctx.useTextMode() },
      'Немає мікрофона? Пройти текстом'),
  )));
}

function micErrorCard(kind, ctx, { shadow = false } = {}) {
  const map = {
    [MIC_ERRORS.DENIED]: {
      t: 'Доступ до мікрофона заборонено',
      b: 'Ти або браузер відхилили запит. Це можна змінити в налаштуваннях сайту й спробувати ще раз.',
    },
    [MIC_ERRORS.EMBEDDED]: {
      t: 'Тут запис недоступний',
      b: 'Застосунок відкритий усередині вбудованого вікна, а воно не передає дозвіл на мікрофон. Це не твої налаштування — там цього не змінити. Відкрий застосунок за його власною адресою, окремою вкладкою.',
    },
    [MIC_ERRORS.NOTFOUND]: {
      t: 'Мікрофон не знайдено',
      b: 'На цьому пристрої немає доступного мікрофона.',
    },
    [MIC_ERRORS.UNSUPPORTED]: {
      t: 'Браузер не дозволяє запис тут',
      b: 'Запис недоступний у цьому контексті — таке буває у вбудованих вікнах. Відкрий застосунок як окрему сторінку.',
    },
    [MIC_ERRORS.OTHER]: { t: 'Не вдалося увімкнути мікрофон', b: 'Спробуй ще раз.' },
  };
  const m = map[kind] || map[MIC_ERRORS.OTHER];
  return h('.card', { style: { borderColor: 'var(--clay)' } },
    h('h3', { style: { color: 'var(--clay)' } }, m.t),
    h('p.tiny', m.b + (shadow ? ' Сьогодні можна просто прочитати фрази вголос без запису — сенс дня від цього не втрачається.' : '')),
    shadow ? null : h('button.btn.btn--ghost.btn--sm.btn--center', { type: 'button', onclick: () => ctx.useTextMode() },
      'Пройти текстом'),
  );
}

function textInputStep(ctx, frame) {
  const ls = ctx.ls;
  const L = ctx.lesson;
  let draft = ls.textDraft || ls.templateSentence || '';
  const counter = h('.caption', { style: { textAlign: 'right' } }, `${draft.length} / 600`);
  const submitBtn = h('button.btn.btn--primary', {
    type: 'button', disabled: draft.trim().length < 10,
    onclick: () => { track('text_fallback_used', { day: L.day }); ctx.submitText(draft.trim()); },
  }, h('span', 'Надіслати на розбір'), h('span.btn__arrow', '→'));
  const ta = h('textarea.field', {
    placeholder: ls.templateSentence || "This week I'm worried about…",
    maxlength: '600', rows: '6', spellcheck: 'false',
    autocapitalize: 'sentences', enterkeyhint: 'done', value: draft,
    oninput: (e) => {
      draft = e.target.value; ctx.ls.textDraft = draft;
      counter.textContent = `${draft.length} / 600`;
      submitBtn.disabled = draft.trim().length < 10;
    },
  });

  return frame(h('.flow.pad-bottom', h('.wrap',
    h('p.eyebrow', { style: { marginTop: '18px' } }, 'Текстовий шлях'),
    h('h2', { style: { fontSize: '1.42rem' } }, ls.templateSentence ? 'Напиши своє речення' : L.lifeQuestion),
    h('p.muted', { style: { marginBottom: '16px' } },
      'Напиши англійською своїми словами. Розбір буде такий самий, як для голосу — не буде тільки тривалості мовлення.'),
    ta, counter,
    h('p.caption', 'Це твій справжній текст: тут не працює жодне розпізнавання голосу, тому й підмінити його нічим.'),
    h('div', { style: { marginTop: '12px' } }, submitBtn),
    micSupported() ? h('button.btn.btn--quiet', { type: 'button', onclick: () => ctx.useVoiceMode() },
      'Повернутися до запису голосом') : null,
  )));
}

/**
 * Чому провал розпізнавання показується екраном, а не alert().
 *
 * Раніше тут був системний alert: сіре тло, чужий шрифт, кнопка
 * «Закрити» — і жодного пояснення, що робити далі. На iPhone він ще й
 * блокує сторінку. Людина, яка вперше в житті сказала щось англійською
 * вголос, отримувала вікно, схоже на поломку телефона.
 *
 * Причина показується словами, бо «спробуйте ще раз» доречне лише для
 * мережі. Якщо запис задовгий або сервер без ключа, повторна спроба
 * нічого не дасть, і чесніше сказати це прямо.
 */
const STT_FAILURE_TEXT = {
  timeout: 'Розпізнавання тривало надто довго — найчастіше так буває на повільному інтернеті. Спробуй ще раз, коли зв\u2019язок буде кращий.',
  network: 'Не вдалося достукатися до сервера. Схоже, зник інтернет.',
  too_long: 'Запис виявився задовгим для надсилання. Скажи коротше — або пройди цей день текстом.',
  no_audio: 'Запис не дійшов до сервера. Спробуй записати ще раз.',
  quota: 'Розпізнавання тимчасово вимкнене на нашому боці — це не твоя помилка і не твій телефон. Повторна спроба зараз не допоможе, але урок можна пройти текстом.',
  stt_failed: 'Сервер розпізнавання відповів помилкою. Спробуй ще раз, а якщо повториться — пройди цей день текстом.',
  stt_empty: 'У записі не почуто мовлення. Найчастіше це означає, що мікрофон узяв надто тихо — спробуй говорити ближче й трохи гучніше.',
  no_key: 'Розпізнавання тимчасово вимкнене на нашому боці. Це не твоя помилка — пройди цей день текстом, а голос повернеться.',
  stt_forbidden: 'Розпізнавання тимчасово недоступне на нашому боці. Це не твоя помилка — пройди цей день текстом.',
  bad_stt: 'Розпізнавання тимчасово недоступне на нашому боці. Це не твоя помилка — пройди цей день текстом.',
};

function sttFailureCard(ctx) {
  const code = ctx.ls.sttError;
  if (!code) return null;
  const known = STT_FAILURE_TEXT[code];
  return h('.card.card--warn', { style: { marginBottom: '16px' } },
    h('p.eyebrow', 'Не вдалося розпізнати'),
    h('p', { style: { marginBottom: '8px' } },
      known || 'Не вдалося розпізнати запис. Спробуй ще раз або пройди цей день текстом.'),
    h('p.caption', { style: { marginBottom: '12px' } },
      'Твій запис нікуди не подівся — він нижче, і його можна надіслати ще раз.'),
    // Шлях далі мусить бути на відстані одного дотику. Людина, яка щойно
    // тричі вперлася в стіну, не шукатиме його в меню.
    h('button.btn.btn--quiet.btn--center', {
      type: 'button', onclick: () => ctx.useTextMode(),
    }, 'Пройти цей день текстом'),
  );
}

function reviewStep(ctx, page) {
  const ls = ctx.ls;
  return page([
    h('p.eyebrow', { style: { marginTop: '18px' } }, 'Перед надсиланням'),
    h('h2', 'Послухай ', h('em', 'себе.')),
    sttFailureCard(ctx),
    h('p.muted', { style: { marginBottom: '16px' } },
      'Це тільки для тебе. Не подобається — перезапиши, ніхто цього не почує.'),
    ls.audioBlob ? blobPlayer(ls.audioBlob, {
      title: 'Твій запис', durationMs: ls.durationMs, onDelete: () => ctx.deleteRecording(),
    }) : h('p.muted', 'Запису немає.'),
    h('p.caption', 'Після розбору це аудіо буде видалене. Воно не зберігається.'),
  ], actionbar(
    primaryBtn('Надіслати на розбір', () => ctx.submitVoice(), { arrow: '→' }),
    h('.btn-row', { style: { marginTop: '8px' } },
      h('button.btn.btn--ghost.btn--center.btn--sm', { type: 'button', onclick: () => ctx.retake() }, 'Перезаписати'),
      h('button.btn.btn--danger.btn--sm', { type: 'button', onclick: () => ctx.deleteRecording() }, 'Видалити'),
    ),
  ));
}

function transcriptStep(ctx, page) {
  const t = ctx.ls.transcript;
  const isDemo = t && t.isDemo;
  return page([
    h('p.eyebrow', { style: { marginTop: '18px' } }, 'Що почув застосунок'),
    isDemo ? mockBadge('Це НЕ розшифровка вашого голосу. Справжнє розпізнавання ще не підключене, тому показано підготовлений демонстраційний текст — щоб ви могли пройти урок до кінця.') : null,
    t && t.provider === 'text-input'
      ? h('p.caption', { style: { marginTop: '-4px' } }, '✓ Це рівно той текст, який ви написали. Розпізнавання голосу тут не застосовувалося.')
      : null,
    youLayer('Твоя відповідь',
      h('p', { style: { marginBottom: 0, fontFamily: 'var(--font-serif)', fontSize: '1.15rem', lineHeight: 1.5 } },
        t ? t.text : '')),
    h('.card',
      h('h3', 'Це схоже на те, що ти сказав?'),
      h('p.tiny', isDemo
        ? 'У демо-режимі — звісно ні. У робочій версії тут можна повернутися й перезаписати, якщо розпізнало неправильно.'
        : 'Якщо текст сильно розходиться з тим, що ти говорив, краще перезаписати — інакше розбір буде не про твою відповідь.'),
      h('.btn-row',
        h('button.btn.btn--ghost.btn--center.btn--sm', { type: 'button', onclick: () => ctx.retake() }, 'Ні, перезаписати'),
        h('button.btn.btn--primary.btn--center.btn--sm', { type: 'button', onclick: () => ctx.goStep(ctx.ls.step + 1) }, 'Так, далі'),
      ),
    ),
  ]);
}

// Текст, коли правок немає. Залежить від того, ХТО розбирав.
/**
 * Чому цього разу перевіряли правила, а не AI.
 *
 * «Зв'язок не спрацював» і «AI тимчасово вимкнено» — різні речі, і
 * людина має право знати, яка саме з них сталася. Одне формулювання на
 * всі випадки читалося б як поломка там, де насправді межа доступу або
 * свідомо вимкнена функція.
 */
function fallbackReasonNote(a) {
  const tail = ' Твоє речення перевірив набір правил просто в телефоні — без AI.';
  switch (a && a.reason) {
    case 'no_pass':
      return 'Розбір із AI зараз доступний учасникам закритого тесту.' + tail;
    case 'ai_off':
    case 'ai_unavailable':
      return 'Розбір із AI тимчасово вимкнений.' + tail;
    case 'global_cap':
      return 'Денну межу витрат на AI вичерпано.' + tail;
    case 'rate_limited':
      return 'Забагато запитів за короткий час.' + tail;
    default:
      return 'Зв\u2019язок із помічником не спрацював.' + tail;
  }
}

function emptyAnalysisNote(ctx, a) {
  // Розбір відкинуто захистом сенсу. Промовчати про це не можна: «нема
  // що виправляти» прозвучало б як підтвердження правильності, якого
  // ніхто не давав, — а насправді правки БУЛИ, просто вони міняли зміст.
  if (a && a.meaningFallback) {
    return 'Помічник повернув версію, яка міняла зміст сказаного, тому ми її не показали. Це не означає, що в реченні немає помилок.';
  }
  const ruleBased = ctx.providerMode === 'mock' || !!(a && a.fellBack) || !!(a && a.isDemo);
  return ruleBased
    ? 'Правила не знайшли типових помилок. Це не означає «ідеально» — це означає, що цей набір правил не має що сказати.'
    : 'Розбір не знайшов, що тут виправити. Значить, це речення можна лишити як є.';
}

function correctionsStep(ctx, page, next) {
  const a = ctx.ls.analysis;
  const list = (a && a.corrections) || [];
  track('feedback_shown', { day: ctx.lesson.day, count: list.length });
  return page([
    h('p.eyebrow', { style: { marginTop: '18px' } }, 'Розбір'),
    h('h2', list.length
      ? h('span', list.length === 1 ? 'Одна річ, ' : 'Кілька речей, ', h('em', 'і не більше.'))
      : a && a.meaningFallback
        ? h('span', 'Цей розбір ', h('em', 'ми не показуємо.'))
        : h('span', 'Тут майже ', h('em', 'нема що виправляти.'))),
    h('p.muted', { style: { marginBottom: '18px' } },
      a && a.totalFound > list.length
        ? `Дрібніших неточностей більше (${a.totalFound}), але показуємо максимум три — решта зараз не важлива.`
        : 'Показуємо максимум три — решта зараз не важлива.'),
    a && a.isDemo ? h('span.pill.pill--mock', { style: { marginBottom: '14px' } }, 'Демо: розбір за правилами, без AI') : null,
    list.length
      ? analysisLayer('Мовний розбір', ...list.map(c => h('.fix',
          h('.fix__kind', KIND_LABEL[c.kind] || c.kind),
          h('.fix__swap', h('span.fix__before', c.before), ' → ', h('span.fix__after', c.after)),
          h('.fix__why', c.why),
        )))
      : analysisLayer('Мовний розбір', h('p', { style: { marginBottom: 0 } },
          // Хто саме промовчав — важливо. Простий набір правил не має права
          // казати «все гаразд»: він бачить лише те, що в нього вписане.
          // Розбір із AI про це сказати може — але про знайдене, а не про
          // досконалість, якої він не перевіряв.
          emptyAnalysisNote(ctx, a))),
    h('p.caption', 'Зміст твоєї відповіді не змінювався. Виправляли тільки форму.'),
  ], actionbar(primaryBtn(list.length ? 'Показати природнішу версію' : 'Далі', next, { arrow: '→' })));
}

function improvedStep(ctx, page, next) {
  const ls = ctx.ls;
  const a = ls.analysis;
  const safe = filterAiOutput(a ? a.improved : '');
  const text = safe.text;
  const original = ls.transcript ? ls.transcript.text : '';
  const unchanged = safe.ok && norm(text) === norm(original);
  // Розбір на простих правилах не має права стверджувати правильність —
  // байдуже, чи це демо-режим, чи запасний розбір після мовчання сервера.
  const fellBack = !!(a && a.fellBack);
  const ruleBased = ctx.providerMode === 'mock' || fellBack;
  // Захист сенсу відкинув правку. Без окремої гілки екран сказав би
  // «Ти сказав це правильно одразу» — тобто підтвердив би правильність,
  // якої ніхто не перевіряв, та ще й після того, як помічник щойно
  // спробував підмінити зміст. Це найгірший рядок, який тут може стояти.
  const meaningBlocked = !!(a && a.meaningFallback);
  // А розбір, якого взагалі не сталося, не має права вдавати розбір.
  const failed = !!(a && a.failed);

  const repeatBtn = h('button.btn.btn--ghost.btn--center', { type: 'button' }, h('span', 'Повторити за диктором'));
  repeatBtn.addEventListener('click', () => {
    track('improved_audio_played', { day: ctx.lesson.day });
    repeatBtn.disabled = true;
    repeatBtn.replaceChildren(h('.eq', h('i'), h('i'), h('i'), h('i')),
      h('span', { style: { marginLeft: '10px' } }, 'Слухай і повторюй…'));
    ctx.tts.speak(text, {
      rate: 0.85,
      onend: () => { repeatBtn.disabled = false; repeatBtn.replaceChildren(h('span', 'Повторити за диктором')); },
    });
  });

  return page([
    // «Нічого не знайшли» і «все правильно» — різні речі, і плутати їх не можна.
    // На простих правилах нуль правок означає лише те, що такого правила немає:
    // підтвердити помилку як правильну — гірше, ніж промовчати про неї.
    h('p.eyebrow', { style: { marginTop: '18px' } },
      failed ? 'Розбір не вдався'
        : meaningBlocked ? 'Розбір відхилено'
        : unchanged ? (ruleBased ? 'Без правок' : 'Нічого міняти') : 'Та сама думка'),

    h('h2', failed
      ? h('span', 'Не вдалося ', h('em', 'розібрати цю відповідь.'))
      : meaningBlocked
        ? h('span', 'Лишаємо ', h('em', 'твої слова.'))
        : unchanged
          ? (ruleBased
              ? h('span', 'Правила тут ', h('em', 'нічого не знайшли.'))
              : h('span', 'Ти сказав це ', h('em', 'правильно одразу.')))
          : h('span', 'Твої слова. ', h('em', 'Трохи природніше.'))),
    h('p.muted', { style: { marginBottom: '20px' } }, failed
      ? 'Зв\'язок із помічником не спрацював, тож твоє речення ніхто не перевіряв. Нижче — те, що ти сказав, як є. Спробуй ще раз пізніше.'
      : meaningBlocked
      ? 'Помічник запропонував версію, яка міняла зміст сказаного — наприклад, прибирала заперечення. Ми такого не показуємо: краще лишити твої слова, ніж навчити неправди. Це не означає, що помилок немає.'
      : unchanged
        ? (ruleBased
            ? 'Це не означає, що речення правильне — тільки те, що в цьому списку правил немає нічого на цей випадок. Справжній розбір буде, коли підключимо AI.'
            : 'Розбір не знайшов, що тут поліпшити. Це твоє речення таким, як ти його сказав.')
        : 'Це не зразкова відповідь із підручника. Зміст твій — змінена тільки форма.'),

    // Запасний розбір мусить бути підписаний. Людина має право знати, що
    // саме її перевіряло: набір правил чи модель. Інакше наступного разу
    // вона не зрозуміє, чому розбори різні.
    fellBack ? h('.card.card--warn', { style: { marginBottom: '16px' } },
      h('p.eyebrow', 'Розбір за простими правилами'),
      h('p', { style: { marginBottom: '6px' } }, fallbackReasonNote(a)),
      h('p.caption', { style: { marginBottom: 0 } },
        'Правила ловлять найчастіші помилки, але не всі. Що вони не знайшли — не обов\u2019язково правильне.'),
    ) : null,

    !safe.ok
      ? h('.card', { style: { borderColor: 'var(--danger)' } },
          h('h3', { style: { color: 'var(--danger)' } }, 'Розбір заблоковано'),
          h('p.tiny', { style: { marginBottom: 0 } },
            'Вихід помічника не пройшов перевірку безпеки (' + safe.violations.map(v => v.why).join(', ') + '), тому його не показано.'))
      : unchanged
        ? h('.thought.thought--improved', { style: { marginBottom: '16px' } },
            h('small', 'Твоє речення'),
            h('p.thought__text', text),
            h('.thought__note', failed
              ? 'Не перевірено — розбір не відбувся.'
              : ruleBased ? 'Показано як є, без перевірки.' : 'Без жодної правки.'))
        : thoughtPair({
            original, improved: text,
            originalLabel: 'Як сказав ти', improvedLabel: 'Трохи природніше',
            note: 'Та сама думка. Більше впевненості.',
          }),

    ctx.tts.available() ? ttsPlayer(ctx.tts, text, { title: unchanged ? 'Послухати своє речення' : 'Послухати покращену версію' }) : null,
    ctx.tts.available() ? repeatBtn : h('p.caption', 'Озвучення недоступне в цьому браузері.'),

    // «СКАЖИ ЩЕ РАЗ» — друга спроба.
    //
    // Найпряміша практика мовлення, яка в нас є, і коштує вона нуль.
    // Різниця з кнопкою вище принципова: там людина повторює за
    // диктором, тут — каже СВОЮ думку, уже з новим формулюванням.
    //
    // Нічого не записуємо і нічого не перевіряємо: натиснута кнопка —
    // це самооцінка, і так вона й підписана. Нам вона потрібна як
    // єдине число про другу спробу, людині — як привід її зробити.
    (failed || meaningBlocked) ? null : (ctx.ls.saidAgain
      ? h('.card', { style: { background: 'var(--accent-soft)', borderColor: 'var(--accent)' } },
          h('p.eyebrow', 'Друга спроба'),
          h('p', { style: { marginBottom: 0 } }, 'Ти сказав це ще раз. Третій раз буде легшим за другий.'))
      : h('.card',
          h('p.eyebrow', 'Скажи ще раз'),
          h('p', { style: { marginBottom: '12px' } },
            'Тепер скажи свою думку вголос ще раз — уже з новим формулюванням. '
            + 'Нічого не записуємо й не перевіряємо: це для тебе.'),
          h('button.btn.btn--ghost.btn--center', {
            type: 'button',
            onclick: () => {
              ctx.ls.saidAgain = true;
              track('said_again', { day: ctx.lesson.day });
              ctx.rerender();
            },
          }, 'Я сказав ще раз'))),

    // Провалений розбір можна повторити НЕ перезаписуючи голос:
    // транскрипція вже є, і змушувати людину говорити все спочатку через
    // нашу помилку — найшвидший спосіб втратити її назавжди.
    (failed || fellBack) ? h('.card',
      h('p.eyebrow', 'Спробувати ще раз'),
      h('p', { style: { marginBottom: '12px' } }, fellBack
        ? 'Якщо хочеш розбір від AI — спробуй ще раз. Голос перезаписувати не треба, твій текст збережений.'
        : 'Те, що ти сказав, збережене. Повторний розбір не вимагає записувати голос заново.'),
      h('button.btn.btn--center', {
        type: 'button', onclick: () => ctx.retryAnalysis && ctx.retryAnalysis(),
      }, 'Розібрати ще раз'),
    ) : null,

    a && a.usedTargets && !failed ? usedConstructions(ctx.lesson, a.usedTargets, { compact: true }) : null,
  ], actionbar(
    primaryBtn('Далі', next, { arrow: '→' }),
    h('button.btn.btn--quiet', { type: 'button', onclick: () => ctx.retake(true) }, 'Записати ще раз із цим знанням'),
  ));
}

/**
 * День 7 проти дня 3 — дві однакові відкриті відповіді з різницею в тиждень.
 * Порівнюємо тільки їх: порівнювати повторення за диктором із монологом
 * було б нечесно, і це сказано прямо.
 */
function comparisonBlock(ctx, secsNow) {
  const d3 = (ctx.lessonsState && ctx.lessonsState['3']) || null;
  const secsThen = d3 && d3.speechMs ? Math.round(d3.speechMs / 1000) : null;
  const phraseThen = (ctx.savedPhrases || []).filter(p => p.day === 3).slice(-1)[0];
  const phraseNow = ctx.ls.savedPhrase;

  if (!d3 && !phraseThen) {
    return h('.card',
      h('p.eyebrow', 'Порівняння з днем 3'),
      h('p.tiny', { style: { marginBottom: 0 } },
        'Дані дня 3 не знайдені — схоже, той день проходили на іншому пристрої або дані вже видалені. Порівняти нема з чим, але сьогоднішня відповідь від цього не гірша.'),
    );
  }

  const delta = (secsThen != null && secsNow != null)
    ? Math.round(((secsNow - secsThen) / Math.max(secsThen, 1)) * 100) : null;

  return h('div',
    h('.card',
      h('p.eyebrow', 'День 3 → День 7'),
      h('.metric-row', { style: { marginBottom: '0' } },
        h('.metric',
          h('b', secsThen != null ? secsThen : '—'),
          h('span', 'секунд у день 3')),
        h('.metric',
          h('b', secsNow != null ? secsNow : '—'),
          h('span', 'секунд сьогодні')),
      ),
      delta != null ? h('p.caption', { style: { marginTop: '12px', marginBottom: 0 } },
        delta > 0
          ? `Сьогодні ти говорив на ${delta}% довше, ніж чотири дні тому.`
          : delta === 0
            ? 'Тривалість та сама. Дивись не на секунди, а на речення нижче.'
            : 'Сьогодні коротше — і це нормально: коротко сказати складніше, ніж довго.')
        : h('p.caption', { style: { marginTop: '12px', marginBottom: 0 } },
            'Один із днів пройдено текстом, тож секунди не порівнюємо.'),
    ),
    (phraseThen && phraseNow) ? thoughtPair({
      original: phraseThen.text, improved: phraseNow,
      originalLabel: 'Твоє речення в день 3',
      improvedLabel: 'Твоє речення сьогодні',
      note: 'Між ними — чотири дні й п\'ять розмов уголос.',
    }) : null,
  );
}

function usedConstructions(L, used, { compact = false } = {}) {
  const hit = L.targets.filter(t => used.includes(t.id));
  const rest = L.targets.filter(t => !used.includes(t.id));
  return h('.card', { style: { marginTop: compact ? '14px' : '0' } },
    h('p.eyebrow', 'Конструкції у твоїй відповіді'),
    hit.length
      ? h('.used-list', ...hit.map(t => h('.used', h('.used__mark', '✓'), h('span', t.en))))
      : h('p', { style: { marginBottom: '6px' } }, 'Цього разу жодна з трьох не прозвучала — і це нормально.'),
    rest.length
      ? h('p.caption', { style: { marginBottom: 0, marginTop: hit.length ? '12px' : '0' } },
          (hit.length ? 'Лишилися на потім: ' : 'Спробуй їх наступного разу: ') + rest.map(t => t.en).join(' · '))
      : h('p.caption', { style: { marginBottom: 0, marginTop: '12px' } }, 'Усі три — в одній відповіді.'),
  );
}

function savePhraseStep(ctx, page, next) {
  const ls = ctx.ls;
  const text = (ls.analysis && ls.analysis.improved) || '';
  const options = splitSentences(text).slice(0, 4);
  let picked = ls.pickedPhrase || options[0] || '';
  // Якщо правила не знайшли жодної правки, «покращена» версія — це просто
  // те, що людина сказала. Пропонувати таке на згадку як зразок не можна:
  // саме так «I will called them this week» ледь не лишилося вивченим.
  const unchecked = !!ls.analysis && (
    (ls.analysis.corrections || []).length === 0 && ctx.providerMode === 'mock'
    || ls.analysis.failed
  );

  return page([
    h('p.eyebrow', { style: { marginTop: '18px' } }, 'Забрати з собою'),
    h('h2', 'Одна фраза ', h('em', 'на повторення.')),
    // Чесно про те, ЩО саме зберігається. Речення беруться з
    // природнішої версії, а не з того, що людина сказала дослівно.
    // Називати це «моя фраза» було неправдою, і вона ж повторювалася
    // потім на екрані «Твої слова».
    h('p.muted', { style: { marginBottom: '20px' } },
      unchecked
        ? 'Вибери речення, яке хочеш уміти сказати не думаючи. Це твої слова як є — правила в них нічого не змінили.'
        : 'Вибери речення, яке хочеш уміти сказати не думаючи. Це природніший варіант твоєї думки, а не те, що ти сказав дослівно.'),
    unchecked
      ? h('.card', { style: { borderColor: 'var(--clay)', marginBottom: '16px' } },
          h('p.tiny', { style: { marginBottom: 0 } },
            'Обережно: правила нічого не змінили в цій відповіді, тож це твої слова як є, без перевірки. '
            + 'Помилка, на яку немає правила, так і лишиться в збереженій фразі. Коли підключимо AI, перевірка буде справжня.'))
      : null,
    options.length
      ? h('div', ...options.map(s => h('button.choice', {
          type: 'button', 'aria-pressed': picked === s ? 'true' : 'false',
          onclick: () => { picked = s; ctx.ls.pickedPhrase = s; ctx.rerender(); },
        }, h('.choice__dot'), h('.choice__body',
          h('b', { style: { fontWeight: 500, fontFamily: 'var(--font-serif)', fontSize: '1.02rem' } }, s)))))
      : h('p.muted', 'Немає з чого вибрати.'),
  ], actionbar(
    primaryBtn('Зберегти цю фразу', () => { ctx.savePhrase(picked, !unchecked); next(); }, { arrow: '🔖' }),
    h('button.btn.btn--quiet', { type: 'button', onclick: next }, 'Пропустити'),
  ));
}

// Чому ми не оцінюємо вимову — і чому це сказано вголос, а не замовчано.
//
// Перша тестувальниця (01.10.2026) написала: «прогрес я бачу, а де були
// помилки у вимові — ні, отже не знаючи помилок я не зможу виправити».
// Вона мала рацію в тому, що мовчання читається як недоробка, яку людина
// знаходить сама.
//
// Відповідь із ДВОХ половин, і друга обов'язкова. Сказати лише про
// акцент — приємно й правдиво, але це сховало б технічну межу за гарною
// цінністю. А саме цього продукт про себе й не дозволяє.
function pronunciationNote(short = false) {
  if (short) {
    return h('p.caption', { style: { marginTop: '10px' } },
      'Вимову застосунок не оцінює: акцент — не помилка, а чесно виміряти його ми не вміємо.');
  }
  return h('.card', { style: { marginTop: '12px' } },
    h('p.eyebrow', 'Про вимову — одразу й чесно'),
    h('p.tiny',
      'Вимову ми не оцінюємо і не плануємо. Акцент — не помилка: в Америці '
      + 'по-своєму говорять індійці, мексиканці, китайці, техасці й бостонці, і всіх розуміють. '
      + 'Твій акцент — частина того, звідки ти.'),
    h('p.tiny', { style: { marginBottom: 0 } },
      'І до кінця чесно: програма, яка слухає голос, уміє записати слова, але не вміє '
      + 'надійно сказати, де саме ти вимовив неточно. Ставити оцінку навмання ми не будемо — '
      + 'краще не обіцяти того, чого не можемо зробити як слід.'),
  );
}

// Перший день — це повторення за диктором, і розбору в ньому немає
// взагалі. Людина, яка пройшла тільки його, робить природний висновок:
// застосунок не показує помилок. Так і сталося з першою ж
// тестувальницею. Тому останній екран першого дня мусить сказати, що
// буде завтра, — інакше ми отримуємо присуд від людей, які просто не
// дійшли до того місця, де продукт починає працювати.
function nextDayNote(L) {
  return h('.card', { style: { marginTop: '12px' } },
    h('p.eyebrow', 'Завтра інакше'),
    h('p.tiny', { style: { marginBottom: 0 } },
      'Сьогодні ти повторював за диктором — тут немає що виправляти, і розбору теж немає. '
      + 'З другого дня ти скажеш своє власне речення, і застосунок покаже, що саме в ньому '
      + 'змінив би і чому. Саме там починається те, заради чого все це.'),
  );
}

/**
 * Чим саме був цей день — і як про нього говорити.
 *
 * Аудит 12.11.2026: людина, яка пропустила ВСІ фрази першого дня, усе
 * одно бачила «Ти сказав це вголос». Застосунок хвалив за те, чого не
 * сталося — та сама заборона, через яку з продукту прибрані дроби, бали
 * й зарахування несказаних конструкцій.
 *
 * Те саме з текстовим шляхом: людина, яка пройшла урок письмово, нічого
 * вголос не казала, і вітати її за сказане — неправда. Шлях при цьому
 * повноцінний, і соромити за нього не можна: тільки назвати як є.
 *
 * Чотири випадки: `spoke` — говорила; `shadowed` — повторювала за
 * диктором; `wrote` — писала; `read` — не вимовила жодної фрази.
 */
export function completionWording({ shadowing, saidCount, textMode, secs, encouragement = '' }) {
  if (shadowing && !saidCount) {
    return {
      kind: 'read',
      summary: 'Жодної фрази вголос сьогодні не прозвучало — ти пропустив усі. Це не провина: іноді немає умов або не хочеться. Але вимовити вголос і є вся вправа, тож завтра варто спробувати хоч одну.',
    };
  }
  if (!shadowing && textMode) {
    return {
      kind: 'wrote',
      summary: 'Сьогодні ти пройшов урок текстом. Це повноцінний шлях — але вголос воно працює інакше, і наступного разу варто спробувати голосом.',
    };
  }
  if (shadowing) {
    return {
      kind: 'shadowed',
      summary: `Ти вимовив ${saidCount} ${plural(saidCount, 'фразу', 'фрази', 'фраз')} англійською. ${encouragement}`,
    };
  }
  return {
    kind: 'spoke',
    summary: secs != null
      ? `Сьогодні ти говорив ${secs} ${plural(secs, 'секунду', 'секунди', 'секунд')} мовою, якою боявся говорити.`
      : 'Сьогодні ти сформулював це англійською — своїми словами.',
  };
}

function completeStep(ctx, page) {
  const ls = ctx.ls;
  const L = ctx.lesson;
  const a = ls.analysis;
  const shadowing = L.kind === 'shadowing';
  const used = (a && a.usedTargets) || [];
  const secs = shadowing
    ? (ls.shadowMs ? Math.round(ls.shadowMs / 1000) : null)
    : (ls.durationMs ? Math.round(ls.durationMs / 1000) : null);
  const practice = L.practice[ctx.mode] || L.practice.open;
  const improved = (a && a.improved) || '';
  const trophyLine = shadowing ? L.trophyLine : (ls.savedPhrase || splitSentences(improved)[0] || improved);
  const trophyFoot = shadowing ? L.trophyFoot : 'Тиждень тому цього речення не існувало.';
  const answer = ls.transcript ? ls.transcript.text : '';
  // БУЛО: .join(' ') по масиву ОБ'ЄКТІВ. JavaScript мовчки перетворював
  // кожен на «[object Object]», регулярка витягала з цього «object» і
  // «Object» — і кожна промовлена фраза завжди давала рівно два «слова»,
  // хоч там одне слово, хоч двадцять. На живому прикладі першого дня
  // екран показував 4 замість 9.
  //
  // Метрика, яка показує вигадане число, знецінює всі інші на тому ж
  // екрані — те саме правило, через яке з продукту прибрані дроби й бали.
  const words = shadowing
    ? (L.shadow.items.filter(i => (ls.shadowDone || []).includes(i.id))
        .map(i => i.text).join(' ').match(/[A-Za-z'’]+/g) || []).length
    : (answer.match(/[A-Za-z'’]+/g) || []).length;
  const saidCount = shadowing ? (ls.shadowDone || []).length : null;

  // ЧОТИРИ РІЗНІ РЕЧІ, І НАЗИВАТИ ЇХ ОДНАКОВО НЕ МОЖНА.
  //
  // Аудит 12.11.2026: людина, яка пропустила ВСІ фрази першого дня,
  // усе одно бачила «Ти сказав це вголос». Застосунок хвалив за те,
  // чого не сталося, — і це та сама заборона, через яку з продукту
  // прибрані дроби, бали й зарахування несказаних конструкцій.
  //
  // Те саме з текстовим шляхом: людина, яка пройшла урок письмово,
  // нічого вголос не казала, і вітати її за сказане — неправда.
  const w = completionWording({
    shadowing, saidCount, textMode: !!ls.textMode, secs, encouragement: L.encouragement,
  });
  const headline = w.kind === 'read'
    ? h('span', 'Сьогодні ти ', h('em', 'читав.'))
    : w.kind === 'wrote'
      ? h('span', 'Ти написав це ', h('em', 'англійською.'))
      : w.kind === 'shadowed'
        ? h('span', 'Ти сказав це ', h('em', 'уголос.'))
        : h('span', 'Ти сказав це ', h('em', 'англійською.'));
  const summary = w.summary;

  return page([
    h('p.eyebrow', { style: { marginTop: '20px' } }, `День ${L.day} — пройдено`),
    h('h1', { style: { fontSize: '2rem', marginBottom: '14px' } }, headline),
    h('p.muted', { style: { marginBottom: '22px' } }, summary),

    trophyLine ? h('.trophy',
      h('.trophy__eyebrow', shadowing ? 'Фраза дня' : 'Твоє речення сьогодні'),
      h('p.trophy__text', trophyLine),
      h('p.trophy__foot', trophyFoot),
    ) : null,

    h('.metric-row',
      h('.metric',
        h('b', secs != null ? secs : '—'),
        h('span', secs != null
          ? (shadowing ? 'секунд ти говорив уголос' : 'секунд твого мовлення (разом із паузами)')
          : 'без заміру мовлення')),
      h('.metric',
        h('b', String(words)),
        h('span', shadowing ? 'слів англійською ти вимовив' : 'слів англійською у твоїй відповіді')),
    ),
    !shadowing && ls.retakes ? h('p.caption', { style: { marginTop: '-6px' } },
      `Ти пробував ще раз ${ls.retakes} ${plural(ls.retakes, 'раз', 'рази', 'разів')} — це теж рахується.`) : null,

    shadowing ? null : usedConstructions(L, used),

    // Обидва пояснення показуються саме на першому дні: це єдиний екран,
    // який гарантовано бачить КОЖЕН, хто відкрив застосунок.
    shadowing ? nextDayNote(L) : null,
    shadowing ? pronunciationNote() : null,

    h('.layer.layer--human', { style: { marginTop: '14px' } },
      h('.layer__tag', '✎ ' + practice.title),
      h('p', { style: { marginBottom: 0 } }, practice.body)),

    h('.card',
      h('p.eyebrow', 'Один крок на сьогодні'),
      h('p', { style: { marginBottom: L.realTalk ? '14px' : 0, fontSize: '.95rem' } },
        L.step[ctx.mode] || L.step.open),
      realTalkPlan(L)),

    L.kind === 'monologue' ? comparisonBlock(ctx, secs) : null,

    h('.card',
      h('p.eyebrow', 'Маршрут'),
      h('p.tiny', { style: { marginBottom: '4px' } }, ctx.routeNote),
      h('.route-dots', ...Array.from({ length: 7 }, (_, i) =>
        h('i' + (ctx.completedDays.includes(i + 1) || i + 1 === L.day ? '.on' : '')))),
    ),
  ], actionbar(primaryBtn(ctx.nextDayLabel || 'На головну', ctx.onFinish || ctx.onExit, { arrow: '→' })));
}

/**
 * План розмови з живою людиною — день 6.
 *
 * Найсміливіший крок маршруту досі звучав як «скажи це комусь» і лишав
 * людину саму. Тут три речі, через які люди не роблять цього кроку:
 * не знають КОМУ, не пам'ятають ЯКУ фразу, і бояться, що не зрозуміють
 * і доведеться стояти мовчки.
 */
function realTalkPlan(L) {
  const rt = L.realTalk;
  if (!rt) return null;
  return h('div',
    h('p.tiny', { style: { marginBottom: '6px', fontWeight: 600 } }, 'Кому можна сказати'),
    h('ul.list.tiny', { style: { marginBottom: '12px' } }, ...rt.who.map(w => h('li', w))),

    h('p.tiny', { style: { marginBottom: '6px', fontWeight: 600 } }, 'З чого почати'),
    h('.thought.thought--improved', { style: { marginBottom: '12px' } },
      h('p.thought__text', { style: { fontSize: '1.1rem' } }, rt.line),
      h('p.thought__note', rt.lineUk)),

    rt.rescue ? h('div',
      h('p.tiny', { style: { marginBottom: '6px', fontWeight: 600 } }, 'Якщо не зрозуміють'),
      h('p.tiny', { style: { marginBottom: 0 } },
        h('b', rt.rescue), ' — ', rt.rescueUk,
        ' Цю фразу ти вже вчив у перший день. Її достатньо: не треба ні вибачатися, ні переходити на українську.'),
    ) : null,
  );
}

/* ---------------- утиліти ---------------- */

/**
 * Ділить текст на речення, ЗАЛИШАЮЧИ крапку в кінці кожного.
 *
 * Написано через match, а не через split із lookbehind, і це не стиль.
 * Lookbehind у регулярці — синтаксична помилка для Safari до 16.4, а
 * синтаксична помилка в регулярному виразі валить УВЕСЬ модуль ще на
 * розборі файлу. Тобто один символ тут гасив би не цю функцію, а весь
 * екран уроку — на кожному старшому iPhone, мовчки й без жодного сліду
 * в наших тестах, бо headless Chromium lookbehind розуміє.
 */
export function splitSentences(text) {
  const parts = String(text || '').match(/[^.!?]+[.!?]*/g) || [];
  return parts.map(s => s.trim()).filter(s => s.length > 8);
}
function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}
export { detectCrisis };
// Експортується заради тесту: формулювання на цьому екрані — частина
// обіцянки продукту, і «причесати» його назад до «правильно одразу»
// не можна непомітно.
export { emptyAnalysisNote, fallbackReasonNote };
