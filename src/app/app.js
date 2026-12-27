import { h, mount } from '../lib/dom.js';
import * as store from '../lib/storage.js';
import { track, flush, clearDevice, clearLog } from '../lib/analytics.js';
import { getProviders, textAsTranscript } from '../providers/index.js';
import { adoptPassFromUrl, clearPass } from '../lib/pass.js';
import { adoptAllFromUrl } from '../lib/demo.js';
import { pullInto, debouncedPush, wipeRemote, syncAvailable } from '../lib/sync.js';
import { usableDraft, draftOf, worthSaving } from '../lib/draft.js';
import { reasonOf } from '../providers/http.js';
import { createMockLlm } from '../providers/mock.js';

// Запасний розбір за правилами. Живе в браузері, не потребує ні мережі,
// ні грошей, і вмикається тільки тоді, коли справжній AI не відповів.
// Запасний розбір після мовчання сервера — без штучної паузи: людина
// вже відчекала свій таймаут, другий раз чекати нема за що.
const fallbackLlm = createMockLlm({ thinkMs: 0, jitterMs: 0 });
import { detectTargets } from '../providers/mock.js';
import { detectCrisis } from '../lib/safety.js';
import { LandingScreen } from '../screens/landing.js';
import { OnboardingScreen, ModeScreen, ONBOARDING_QUESTIONS, ONBOARDING_TOTAL } from '../screens/onboarding.js';
import { RouteScreen } from '../screens/route-home.js';
import { shouldAsk, recordAnswer, REPLY, EVENT } from '../lib/real-talk.js';
import { LessonScreen, stepsOf, splitSentences } from '../screens/lesson.js';
import { CrisisScreen } from '../screens/crisis.js';
import { SettingsScreen, PrivacyScreen, ProgressScreen } from '../screens/settings.js';
import { WordsScreen } from '../screens/words.js';
import { getLesson, isDayUnlocked, nextDay, builtDays, routeComplete } from '../content/lessons.js';
import { dueCards, afterAnswer } from '../lib/recall.js';
import { collectWords } from '../lib/words.js';
import { ROUTES, getRoute, DEFAULT_ROUTE_ID, nextRouteAfter } from '../content/routes.js';

const root = document.getElementById('root');

// Перепустка забирається з адреси ДО створення провайдерів: саме від неї
// залежить, працюватиме застосунок із AI чи на правилах. Параметр при
// цьому стирається з адресного рядка — щоб не осідав в історії й у
// скопійованих посиланнях.
adoptPassFromUrl();

// ?all=1 — показовий режим із самого посилання. Потрібен, коли продукт
// дивиться людина, яка вирішує: вона не має вмикати перемикачі в
// налаштуваннях, щоб побачити, що в застосунку взагалі є.
const openEverything = adoptAllFromUrl();

const providers = getProviders();

let state = store.load();
if (openEverything && !state.unlockAll) { state.unlockAll = true; store.save(state); }
let draft = { name: state.name, region: state.region, comfort: state.comfort, reminder: state.reminder };
let obIndex = 0;

/** Ефемерний стан уроку. Аудіо живе ТІЛЬКИ тут, у пам'яті вкладки. */
let ls = freshLesson();
// Питання дня 6 ставиться один раз за сеанс, і відповідь на нього
// показується один раз. Обидва прапорці живуть у пам'яті вкладки.
let realTalkReply = null;
let realTalkAsked = false;
function freshLesson() {
  return {
    day: 1, step: 0, audioBlob: null, durationMs: 0, transcript: null, analysis: null,
    retakes: 0, savedPhrase: null, pickedPhrase: null, textMode: false, textDraft: '', recallOpen: null, saidAgain: false,
    micError: null, processingNote: '', crisis: false, sttError: null,
    shadowIndex: 0, shadowDone: [], shadowRec: {}, shadowMs: 0,
    templateSlots: {}, templateSentence: '',
  };
}

// Поля прогресу (activeDay, completedDays…) лежать у стані «пласко» — так
// їх читають усі екрани. Але живуть вони в byRoute[activeRoute], і persist
// синхронізує одне з одним при КОЖНОМУ збереженні. Це навмисно: якби копія
// оновлювалася лише при перемиканні маршруту, вона б рано чи пізно розійшлася
// з правдою, і людина побачила б чужий прогрес.
const ROUTE_FIELDS = ['activeDay', 'completedDays', 'savedPhrases', 'lessons', 'recordings'];

function syncRouteBucket() {
  state.byRoute = state.byRoute || {};
  const id = state.activeRoute || DEFAULT_ROUTE_ID;
  const bucket = {};
  for (const f of ROUTE_FIELDS) bucket[f] = state[f];
  state.byRoute[id] = bucket;
}

// Прогрес їде на сервер ВІДКЛАДЕНО. persist() викликається після кожного
// кроку уроку, і слати знімок щоразу означало б десятки зайвих запитів.
const schedulePush = debouncedPush(
  () => state,
  { withPhrases: () => !!(state.privacy && state.privacy.syncPhrases) },
);

/**
 * Незавершений урок.
 *
 * A9 з аудиту: перезавантаження сторінки скидало урок на початок.
 * Людина, яка записала відповідь, отримала розбір — і в якої заблокувався
 * телефон, мусила записувати все наново. Це не дрібниця зручності: саме
 * тут люди й перестають повертатися.
 *
 * ЩО ЗБЕРІГАЄТЬСЯ: крок, транскрипт, розбір, обрана фраза — усе, крім
 * аудіо. Аудіо не зберігається ніколи, і це правило не порушується тут.
 *
 * ДЕ ЗБЕРІГАЄТЬСЯ: тільки на пристрої. Поле `draft` навмисно відсутнє в
 * SYNCED_FIELDS, тож на сервер воно не їде — там лежала б відповідь
 * людини, а це найчутливіше, що в нас є. На це окремий тест.
 */
// Самі правила живуть у src/lib/draft.js — щоб їх можна було перевірити
// тестом без браузера.
function saveDraft() {
  if (!worthSaving(ls)) return;
  state.draft = draftOf(ls, state.activeRoute);
  persist();
}

function clearDraft() {
  if (!state.draft) return;
  delete state.draft;
  persist();
}

function persist() {
  syncRouteBucket();
  store.save(state);
  // Синхронізація не має права нічого зламати: всередині все загорнуте.
  try { schedulePush(); } catch {}
}

/**
 * Підтягує прогрес із сервера при старті.
 *
 * Навіщо: людина, яка почистила кеш або взяла інший телефон, відкриває
 * те саме посилання й бачить свій тиждень. Саме через це прогрес і
 * переїхав на сервер.
 *
 * Якщо не вийшло — мовчимо й працюємо з місцевим станом. Помилка
 * синхронізації не те, з чим людина має розбиратися вранці.
 */
async function hydrateFromServer() {
  if (!syncAvailable()) return;
  try {
    const merged = await pullInto(state);
    if (!merged) return;
    state = merged;
    syncRouteBucket();
    store.save(state);
    render();
  } catch { /* тиша навмисна */ }
}

// Швидкість диктора мусить жити між уроками: людина обрала раз і більше
// про це не думає. Значення тримає провайдер, збереження — app.js.
if (typeof providers.tts.setRate === 'function') {
  if (Number.isFinite(state.speechRate)) providers.tts.setRate(state.speechRate);
  providers.tts.onRateChange = (r) => {
    state.speechRate = r; persist();
    track('speech_rate_changed', { rate: r });
  };
}

/** Перемикає активний маршрут, не втрачаючи прогресу жодного з них. */
function switchRoute(id) {
  if (id === state.activeRoute) return;
  syncRouteBucket();                       // зберегти те, де були
  state.activeRoute = id;
  const saved = (state.byRoute || {})[id];
  if (saved) {
    for (const f of ROUTE_FIELDS) state[f] = saved[f];
  } else {
    state.activeDay = 1; state.completedDays = [];
    state.savedPhrases = []; state.lessons = {}; state.recordings = {};
  }
  ls = freshLesson();
  store.save(state);
}
function go(hash) {
  // Відповідь на питання дня 6 показується один раз: пішла з екрана —
  // зникла. Інакше вона висіла б там наступного тижня.
  if (hash !== '#/route') realTalkReply = null;
  if (location.hash !== hash) location.hash = hash; else render();
}
export function rerender() { render(); }

/* ---------------- router ---------------- */

function render() {
  const hash = location.hash || '#/';
  const [, route, param] = hash.split('/');

  // Захист: не пускати в урок без онбордингу
  if ((route === 'lesson' || route === 'route' || route === 'progress' || route === 'words' || route === 'settings') && !state.onboarded) {
    return go('#/');
  }

  switch (route) {
    case '':
    case undefined:
      return mount(root, state.onboarded ? routeHome() : LandingScreen({
        providerMode: providers.mode,
        onStart: () => { obIndex = 0; go('#/onboarding'); },
        onPrivacy: () => go('#/privacy'),
      }));

    case 'onboarding':
      return mount(root, OnboardingScreen({
        draft, index: obIndex, total: ONBOARDING_TOTAL,
        onChange: (k, v) => { draft[k] = v; },
        onBack: () => { if (obIndex === 0) go('#/'); else { obIndex--; render(); } },
        onDone: () => {
          if (obIndex < ONBOARDING_QUESTIONS.length - 1) { obIndex++; render(); }
          else go('#/mode');
        },
      }));

    case 'mode':
      return mount(root, ModeScreen({
        value: state.mode, index: ONBOARDING_TOTAL - 1, total: ONBOARDING_TOTAL,
        onPick: (v) => { state.mode = v; render(); },
        onBack: () => { obIndex = ONBOARDING_QUESTIONS.length - 1; go('#/onboarding'); },
        onDone: () => {
          // activeDay рахується для активного маршруту, а не з нуля:
          // людина могла вже щось пройти до того, як домалювався профіль.
          Object.assign(state, draft, {
            onboarded: true,
            activeDay: nextDay(state.completedDays, state.activeRoute),
          });
          persist();
          track('onboarding_completed', { mode: state.mode });
          go('#/route');
        },
      }));

    case 'route':
      return mount(root, routeHome());

    case 'lesson': {
      const day = Number(param) || nextDay(state.completedDays, state.activeRoute);
      const lesson = getLesson(day, state.activeRoute);
      if (!lesson || !isDayUnlocked(day, state.completedDays, state.unlockAll, state.activeRoute)) return go('#/route');
      if (ls.day !== day) {
        ls = freshLesson(); ls.day = day;
        // Відновлюємо рівно той самий день, якщо людина його не докінчила.
        const d = usableDraft(state);
        if (d && d.day === day) { const { route, savedAt, ...rest } = d; ls = { ...ls, ...rest, audioBlob: null }; }
      }
      if (ls.crisis) {
        return mount(root, CrisisScreen({
          region: state.region,
          onBack: () => { ls.crisis = false; ls.step = stepsOf(lesson).indexOf('record'); render(); },
          onExit: () => { ls = freshLesson(); go('#/route'); },
        }));
      }
      // Знімок робиться на КОЖНОМУ показі уроку: кроки змінюються саме
      // через перемалювання, тож це найнадійніша точка.
      saveDraft();
      return mount(root, LessonScreen(lessonCtx(lesson)));
    }

    case 'progress':
      return mount(root, ProgressScreen({ state, providerMode: providers.mode, onBack: () => go('#/route') }));

    case 'words':
      track('words_opened', {});
      return mount(root, WordsScreen({
        state, tts: providers.tts, onBack: () => go('#/route'),
        // Місце в колоді зберігається, щоб наступного дня повторення
        // йшло далі, а не починалося з тих самих конструкцій.
        onRound: (kind, value) => {
          state.practice = { ...(state.practice || {}), [kind]: value };
          store.save(state);
        },
      }));

    case 'settings':
      return mount(root, SettingsScreen({
        state, providerMode: providers.mode,
        hasRecording: !!ls.audioBlob,
        onBack: () => go('#/route'),
        onChangeMode: (v) => { state.mode = v; persist(); render(); },
        unlockAll: !!state.unlockAll,
        onToggleUnlock: () => { state.unlockAll = !state.unlockAll; persist(); render(); },
        onDeleteRecording: () => { deleteRecording(); render(); },
        onRestart: () => {
          const mode = state.mode, name = state.name, region = state.region;
          state = { ...store.DEFAULT_STATE, onboarded: true, mode, name, region, activeDay: 1, createdAt: new Date().toISOString() };
          ls = freshLesson(); persist(); go('#/route');
        },
        onWipe: async () => {
          // A5. Аудит 12.11.2026 показав, що «видалити всі дані» видаляло
          // не все: store.wipe() стирає sia.v1 і sia.events, але НЕ чергу
          // sia.events.queue. Подія про саме видалення сідала в цю чергу
          // й переживала стирання — тобто після «видалити все» з пристрою
          // ще могла піти подія.
          //
          // Порядок тут важливий, і кожен крок має причину.
          track('user_data_deleted');
          // 1. Дочекатися відправки. Раніше flush() не чекали, і подія
          //    або не встигала піти, або йшла вже після стирання.
          try { await flush(); } catch {}
          // 2. Стерти прогрес на сервері ДО того, як зникне перепустка:
          //    без неї ми вже не знатимемо, що саме стирати.
          try { await wipeRemote(); } catch {}
          store.wipe();
          // 3. Журнал І чергу — store.wipe() черги не чіпає.
          clearLog();
          // 4. Перепустка: поки вона лишається, людина впізнавана, і її
          //    прогрес можна підтягнути назад. Це не «видалити все».
          clearPass();
          // 5. Анонімний номер пристрою.
          clearDevice();
          state = store.load(); ls = freshLesson(); draft = {}; obIndex = 0;
          go('#/');
        },
      }));

    case 'privacy':
      return mount(root, PrivacyScreen({
        standalone: !state.onboarded,
        providerMode: providers.mode,
        onBack: () => go(state.onboarded ? '#/settings' : '#/'),
      }));

    default:
      return go('#/');
  }
}

function routeHome() {
  // День 6: питання про розмову з живою людиною. Живе тут, а не в
  // уроці, бо ставиться НАСТУПНОГО разу, коли людина відкриє тему.
  const l6 = getLesson(6, state.activeRoute);
  const realTalk = realTalkReply
    ? { reply: realTalkReply }
    : shouldAsk(state, l6)
      ? {
          line: l6.realTalk.line,
          onAnswer: (a) => {
            state = recordAnswer(state, a);
            store.save(state);
            track(EVENT[a], { route: state.activeRoute || 'fear-7' });
            realTalkReply = REPLY[a];
            render();
          },
        }
      : null;
  if (realTalk && !realTalk.reply && !realTalkAsked) {
    realTalkAsked = true;
    track('real_talk_asked', { route: state.activeRoute || 'fear-7' });
  }

  return RouteScreen({
    state,
    realTalk,
    onSwitchRoute: (id) => {
      switchRoute(id);
      track('route_chosen', { route: id, source: 'route_switch' });
      track('lesson_started', { day: 1, mode: state.mode, source: 'route_switch' });
      go('#/route');
    },
    onOpenDay: (d) => {
      if (!isDayUnlocked(d, state.completedDays, state.unlockAll, state.activeRoute)) return;
      ls = freshLesson(); ls.day = d;
      track('lesson_started', { day: d, mode: state.mode });
      go('#/lesson/' + d);
    },
    draft: usableDraft(state),
    onResumeDraft: () => {
      const d = usableDraft(state);
      if (!d) return;
      const { route, savedAt, ...rest } = d;
      ls = { ...freshLesson(), ...rest, audioBlob: null };
      track('lesson_resumed', { day: d.day });
      go('#/lesson/' + d.day);
    },
    onDropDraft: () => { clearDraft(); render(); },
    onSettings: () => go('#/settings'),
    onProgress: () => go('#/progress'),
    onWords: () => go('#/words'),
  });
}

/* ---------------- lesson controller ---------------- */

function deleteRecording() {
  ls.audioBlob = null; ls.durationMs = 0;
  if (state.recordings) delete state.recordings[String(ls.day)];
  persist();
  track('recording_deleted', { day: ls.day });
}

function lessonCtx(lesson) {
  const SEQ = stepsOf(lesson);
  const done = state.completedDays || [];

  // «Пройдено повністю» рахується з реально пройдених днів, а не з номера
  // поточного. Раніше будь-який сьомий день оголошував маршрут завершеним:
  // людина, яка увімкнула показовий режим і відкрила фінал, бачила «усі 7
  // днів» поруч із чотирма засвіченими крапками. Два твердження на одному
  // екрані, і одне з них брехня.
  const all = builtDays(state.activeRoute);
  const doneNow = new Set([...done, lesson.day]);
  const remaining = all.filter(d => !doneNow.has(d));
  // Наступний — найближчий непройдений попереду; якщо попереду немає,
  // але дірки лишилися, ведемо назад до першої з них.
  const upcoming = remaining.find(d => d > lesson.day) || remaining[0];
  return {
    ls, lesson, mode: state.mode || 'open', tts: providers.tts, providerMode: providers.mode,
    rerender: render,
    completedDays: done,
    savedPhrases: state.savedPhrases || [],
    // «Згадай фразу»: конструкції з пройдених днів, яким настав час
    // повернутися. Розклад живе в стані, логіка — в lib/recall.js.
    recall: {
      cards: dueCards(collectWords(state), state.recall || {}, Date.now(), 3),
      answer: (key, ok) => {
        state.recall = afterAnswer(state.recall || {}, key, ok);
        store.save(state);
        track(ok ? 'recall_hit' : 'recall_miss', {});
        render();
      },
    },
    lessonsState: state.lessons || {},
    routeNote: remaining.length === 0
      ? `Маршрут пройдено повністю — усі ${all.length} днів.`
      : `Пройдено ${doneNow.size} із ${all.length} днів. Наступний — день ${upcoming}.`,
    nextDayLabel: upcoming ? `Далі: день ${upcoming}` : 'До підсумків маршруту',
    onFinish: () => {
      providers.tts.stop();
      if (upcoming) { ls = freshLesson(); ls.day = upcoming; track('lesson_started', { day: upcoming, mode: state.mode }); go('#/lesson/' + upcoming); }
      else go('#/route');
    },

    goStep: (i) => {
      ls.step = Math.max(0, Math.min(SEQ.length - 1, i));
      if (SEQ[ls.step] === 'complete') completeLesson(lesson);
      render();
    },

    onExit: () => { providers.tts.stop(); go('#/route'); },

    acceptConsent: () => {
      state.consent = { voice: true, at: new Date().toISOString() };
      persist();
    },

    useTextMode: () => {
      ls.textMode = true; ls.micError = null;
      const i = SEQ.indexOf('record');
      if (i >= 0) ls.step = i;
      render();
    },

    setTemplateSentence: (text) => { ls.templateSentence = text; persist(); },
    useVoiceMode: () => { ls.textMode = false; render(); },

    setMicError: (kind) => { ls.micError = kind; render(); },

    setRecording: (blob, durationMs) => {
      ls.audioBlob = blob; ls.durationMs = durationMs;
      state.recordings = state.recordings || {};
      state.recordings[String(ls.day)] = { createdAt: Date.now(), durationMs };
      persist();
      ls.step = SEQ.indexOf('review');
      render();
    },

    deleteRecording: () => { deleteRecording(); ls.step = SEQ.indexOf('record'); render(); },

    retake: () => {
      ls.retakes += 1;
      ls.audioBlob = null; ls.durationMs = 0; ls.transcript = null; ls.analysis = null;
      track('retry_started', { day: ls.day, count: ls.retakes });
      ls.step = SEQ.indexOf('record');
      render();
    },

    submitVoice: async () => {
      track('voice_submitted', { day: ls.day, durationMs: ls.durationMs });
      ls.processingNote = providers.mode === 'mock'
        ? 'Демо-режим: справжнє розпізнавання не підключене.'
        : 'Надсилаю аудіо на розпізнавання…';
      ls.step = SEQ.indexOf('processing');
      render();
      try {
        ls.sttError = null;
        const t = await providers.stt.transcribe(ls.audioBlob, { durationMs: ls.durationMs, lang: 'en', day: ls.day, routeId: state.activeRoute });
        // Аудіо більше не потрібне — видаляємо одразу, як і обіцяно.
        ls.audioBlob = null;
        track('transcription_succeeded', { day: ls.day, provider: t.provider });
        await afterTranscript(t, lesson);
      } catch (err) {
        // Причина зберігається й показується людині словами. Раніше тут
        // був системний alert без жодного пояснення, а в аналітику йшло
        // «Error» — тобто на питання «чому не спрацювало» не було
        // відповіді ні в неї, ні в нас.
        //
        // Аудіо НЕ видаляємо: якщо розпізнавання не вдалося, у людини має
        // лишитися те, що вона щойно сказала, щоб надіслати ще раз.
        ls.sttError = reasonOf(err);
        track('transcription_failed', { day: ls.day, reason: ls.sttError });
        ls.processingNote = '';
        ls.transcript = null;
        ls.step = SEQ.indexOf('review');
        render();
      }
    },

    // Повторний розбір по вже наявній транскрипції — без перезапису голосу.
    retryAnalysis: async () => {
      if (!ls.transcript) return;
      ls.processingNote = 'Пробую розібрати ще раз…';
      ls.step = SEQ.indexOf('processing');
      render();
      await afterTranscript(ls.transcript, lesson);
    },

    submitText: async (text) => {
      ls.processingNote = 'Розбираю текст…';
      ls.step = SEQ.indexOf('processing');
      render();
      await new Promise(r => setTimeout(r, 450));
      await afterTranscript(textAsTranscript(text), lesson);
    },

    // edited === true означає, що речення взяте з природнішої версії,
    // а не з дослівних слів людини. Прапорець потрібен екрану «Твої
    // слова»: без нього він підписував чуже формулювання як «те, що ти
    // сказав сам».
    savePhrase: (text, edited = true) => {
      ls.savedPhrase = text;
      state.savedPhrases = state.savedPhrases || [];
      if (!state.savedPhrases.some(p => p.text === text)) {
        state.savedPhrases.push({ id: 'p' + Date.now(), text, day: ls.day, at: Date.now(), edited: !!edited });
      }
      persist();
      track('phrase_saved', { day: ls.day });
    },
  };
}

async function afterTranscript(t, lesson) {
  ls.transcript = t;

  // КРИЗОВИЙ ЗАПОБІЖНИК: якщо спрацював — мовний розбір не запускається взагалі.
  const crisis = detectCrisis(t.text);
  if (crisis.crisis) {
    ls.crisis = true;
    ls.analysis = null;
    render();
    return;
  }

  try {
    ls.analysis = await providers.llm.analyze({
      transcript: t.text, targets: lesson.targets, level: 'A2-B1',
    });
    // Ужиті конструкції рахуються ТІЛЬКИ по сирому тексту людини — і ТІЛЬКИ
    // тут, у коді. Довіряти в цьому моделі не можна: на першому ж живому
    // запиті (19.09.2026) вона зарахувала «I'm worried about» людині, яка
    // сказала «I worried about» — тобто конструкцію, що з'явилася аж після
    // її ж виправлення. Промпт це забороняв; модель заборону проігнорувала.
    // Промпт — прохання, перевірка — код. Те саме правило, що й у дні 6.
    if (ls.analysis) {
      ls.analysis.usedTargets = detectTargets(t.text, lesson.targets || []);
    }
  } catch (err) {
    // Тут була діра: провал розбору підміняв себе «порожнім розбором», і
    // далі екран показував текст користувача як покращену версію. Тобто
    // помилка мережі виглядала як «у тебе все правильно». Провал лишається
    // провалом і так і називається.
    //
    // Але порожній екран — не єдиний чесний варіант. У нас є повноцінний
    // розбір за правилами, який працює прямо в браузері. Коли сервер
    // мовчить, людина отримує його — і може пройти день до кінця, замість
    // упертися в стіну. Умова одна: він мусить бути ПІДПИСАНИЙ як розбір
    // за правилами, а не виданий за AI. Видати простий розбір за складний
    // було б тією самою брехнею, тільки приємнішою на вигляд.
    // Якщо сервер відмовив САМЕ через кризу — показуємо кризовий екран,
    // а не мовний розбір за правилами. Запасний розбір тут був би
    // найгіршою відповіддю: людина сказала щось про біду, а застосунок
    // заходився б виправляти їй артиклі.
    if (reasonOf(err) === 'crisis') {
      ls.crisis = true;
      ls.analysis = null;
      render();
      return;
    }
    track('analysis_failed', { day: ls.day, reason: reasonOf(err) });
    try {
      const local = await fallbackLlm.analyze({
        transcript: t.text, targets: lesson.targets,
      });
      // Причина потрібна не для логу, а для екрана: «зв'язок не
      // спрацював» і «AI тимчасово вимкнено» — різні речі, і людина має
      // право знати, яка саме з них сталася.
      ls.analysis = {
        ...local, isDemo: false, fellBack: true,
        provider: 'rule-based-fallback', reason: reasonOf(err),
      };
    } catch {
      // Навіть правила не спрацювали — тоді це чистий провал.
      ls.analysis = {
        corrections: [], improved: t.text, usedTargets: [], totalFound: 0,
        isDemo: false, failed: true, provider: 'failed',
      };
    }
  }
  ls.step = stepsOf(lesson).indexOf('transcript');
  render();
}

function completeLesson(lesson) {
  // День завершено — чернетка більше не потрібна й не має пропонувати
  // «продовжити» те, що вже зроблено.
  clearDraft();
  const day = lesson.day;
  const key = String(day);
  state.completedDays = Array.from(new Set([...(state.completedDays || []), day]));
  state.activeDay = nextDay(state.completedDays, state.activeRoute);
  state.lessons = state.lessons || {};
  state.lessons[key] = {
    completed: true,
    completedAt: Date.now(),
    kind: lesson.kind,
    retakes: ls.retakes,
    speechMs: (lesson.kind === 'shadowing' ? ls.shadowMs : ls.durationMs) || 0,
    usedTargets: (ls.analysis && ls.analysis.usedTargets) || [],
    // Самооцінка другої спроби. Потрібна як число про те, чи люди
    // говорять ще раз після розбору — найпряміша практика мовлення.
    saidAgain: !!ls.saidAgain,
    phrasesSaid: (ls.shadowDone || []).length,
    viaText: !!ls.textMode,
  };
  if (state.recordings) delete state.recordings[key];
  persist();
  track('lesson_completed', { day, ms: ls.durationMs || 0, mode: state.mode });
}

/* ---------------- PWA install ---------------- */

let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); deferredPrompt = e;
  track('app_install_prompt_shown');
});
window.addEventListener('appinstalled', () => { track('app_installed'); deferredPrompt = null; });
window.__SIA_INSTALL__ = () => {
  if (!deferredPrompt) return false;          // Safari не має цього API — показуємо інструкцію
  deferredPrompt.prompt(); deferredPrompt = null; return true;
};

/* ---------------- boot ---------------- */

window.addEventListener('hashchange', render);
document.addEventListener('visibilitychange', () => { if (document.hidden) providers.tts.stop(); });

// прогрів голосів TTS (Safari/Chrome віддають список асинхронно)
try { window.speechSynthesis && window.speechSynthesis.getVoices(); } catch {}

render();

// Прогрес із сервера підтягується ПІСЛЯ першого показу: людина одразу
// бачить застосунок, а не чекає на мережу. Якщо прогрес прийде — екран
// перемалюється сам.
hydrateFromServer();

// діагностика для тестів
window.__SIA__ = {
  get state() { return state; },
  get lesson() { return ls; },
  get providers() { return providers; },
  render, go,
};
