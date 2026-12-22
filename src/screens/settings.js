import { h, addKids } from '../lib/dom.js';
import { topbar, actionbar, sheet, siteFoot, primaryBtn } from '../app/ui.js';
import { MODES } from './onboarding.js';
import { track, readLog } from '../lib/analytics.js';
import { storageAvailable } from '../lib/storage.js';
import { hasPass, passId } from '../lib/pass.js';
import { buildInfo, buildLabel, isDirty, compareBuilds, fetchLiveBuild, forceRefresh } from '../lib/build.js';

export function PrivacyScreen({ onBack, standalone, providerMode }) {
  const live = providerMode === 'http';
  return h('.screen',
    topbar({ onBack, title: 'Голос і дані' }),
    h('.flow.pad-bottom', h('.wrap',
      h('p.eyebrow', { style: { marginTop: '18px' } }, 'Ти керуєш своїми даними'),
      h('h1', { style: { fontSize: '1.9rem' } }, 'Приватний ', h('em', 'простір.')),
      h('.card',
        h('.kv', h('span', 'Що обробляється'), h('b', 'Аудіо відповіді')),
        h('.kv', h('span', 'Навіщо'), h('b', 'Текст + мовний розбір')),
        h('.kv', h('span', 'Чи зберігається аудіо'), h('b', 'Ні')),
        h('.kv', h('span', 'Куди йде запис'), h('b', live ? 'На наш сервер → OpenAI' : 'Нікуди, демо-режим')),
        h('.kv', h('span', 'Прогрес'), h('b', storageAvailable() ? 'На пристрої' : 'Тільки в пам\'яті вкладки')),
        h('.kv', h('span', 'Прогрес на сервері'), h('b', hasPass() ? 'Так, без твоїх фраз' : 'Ні')),
        passId() ? h('.kv', h('span', 'Код відновлення'), h('b', passId())) : null,
      ),
      passId() ? h('p.tiny', { style: { marginTop: '8px' } },
        'Якщо почистиш браузер або візьмеш інший телефон — назви цей код, і ми повернемо твої пройдені дні. Сам по собі він нічого не відмикає.',
      ) : null,
      live ? h('div',
        h('h3', { style: { marginTop: '20px' } }, 'Хто ще бачить твою відповідь'),
        h('p.tiny', { style: { marginBottom: '10px' } },
          'Щоб розпізнати голос і розібрати речення, застосунок звертається до ',
          h('b', 'OpenAI'), ' — це стороння компанія. Запит іде через наш сервер, щоб ключі не лежали у твоєму браузері, але дані туди все одно потрапляють.'),
        h('ul.list.tiny',
          h('li', h('b', 'Аудіо'), ' надсилається на розпізнавання. Ми його не зберігаємо — воно живе в пам\u2019яті вкладки й зникає одразу після розшифрування.'),
          h('li', h('b', 'Текст твоєї відповіді'), ' надсилається на мовний розбір. Ми його не зберігаємо.'),
          h('li', 'Ім\u2019я, вибраний тон і збережені фрази не надсилаються нікуди.'),
          // Раніше тут стояло «відповідь не піде нікуди взагалі». Для
          // голосу це неправда: щоб зрозуміти, ЩО сказала людина, аудіо
          // вже треба було розпізнати. Обіцянка, яку не можна виконати,
          // гірша за незручну правду.
          h('li', 'Якщо спрацює захист на слова про кризу — мовний розбір не запускається, і твоя відповідь не йде в мовну модель.'),
          h('li', 'Але якщо ти говорив голосом, запис до того вже був розпізнаний на сервері: інакше ми б не знали, що саме ти сказав. Текстом — не йде нікуди взагалі.'),
        ),

        // Що саме робить із цим OpenAI — не наші слова, а їхня
        // документація. Дата стоїть навмисно: політика може змінитися,
        // і тоді цей екран треба переписати першим.
        h('h3', { style: { marginTop: '20px' } }, 'Що з цим робить OpenAI'),
        h('p.tiny', { style: { marginBottom: '10px' } },
          'Звірено з документацією OpenAI 15.11.2026. Якщо вони змінять політику, цей екран має змінитися першим.'),
        h('ul.list.tiny',
          h('li', h('b', 'Голос. '), 'Для розпізнавання мовлення OpenAI вказує, що не лишає ні журналів, ні збереженого стану — нічого.'),
          h('li', h('b', 'Текст. '), 'Відповіді моделі за замовчуванням зберігалися б у них 30 днів. Ми надсилаємо позначку «не зберігати», тож цього не відбувається.'),
          h('li', h('b', 'Журнали. '), 'Для контролю зловживань OpenAI може тримати записи до 30 днів. На це наша позначка не впливає, і ми не можемо це вимкнути.'),
          h('li', h('b', 'Навчання. '), 'Дані, надіслані через API, за замовчуванням не використовуються для навчання їхніх моделей.'),
        ),
      ) : null,

      h('h3', { style: { marginTop: '20px' } }, 'Що ми знаємо про користування'),
      h('p.tiny', { style: { marginBottom: '10px' } }, live
        ? 'Щоб бачити, де застосунок незручний, ми надсилаємо собі знеособлені події: «відкрив урок», «натиснув запис», «завершив день 3». Назва події, номер дня, час і випадковий номер пристрою — більше нічого.'
        : 'У демо-режимі події нікуди не надсилаються — вони лишаються тільки в цьому браузері.'),
      h('ul.list.tiny',
        h('li', h('b', 'Тексту відповіді в цих подіях немає.'), ' Це не обіцянка, а будова: дозволені поля перелічені списком, усе інше відкидається — і в браузері, і на сервері.'),
        h('li', 'Номер пристрою випадковий і ні з чим не пов\u2019язаний. «Видалити всі дані» стирає і його.'),
      ),

      h('h3', { style: { marginTop: '20px' } }, 'Що ми НЕ робимо'),
      h('ul.list.tiny',
        h('li', 'Не зберігаємо оригінальне аудіо після транскрипції.'),
        h('li', 'Не надсилаємо текст відповіді в аналітику: подія містить лише назву, день і тривалість.'),
        h('li', 'Не пишемо повний текст відповіді в технічні логи помилок.'),
        h('li', 'Не продаємо дані й не передаємо їх нікому, крім названого вище OpenAI, якому вони потрібні, щоб розбір узагалі працював.'),
        h('li', 'Не надсилаємо на сервер твої збережені фрази, ім\u2019я, край і нагадування — навіть коли синхронізуємо прогрес.'),
      ),
      h('h3', { style: { marginTop: '20px' } }, 'Чого ми НЕ заявляємо'),
      h('.banner', h('span', '⚠'), h('span',
        'Ми не стверджуємо, що дані зашифровані. У цій версії шифрування не реалізоване й не перевірене. Прогрес лежить у сховищі браузера у відкритому вигляді — як і в більшості вебзастосунків на цьому етапі.')),
      h('.banner', { style: { marginTop: '10px' } }, h('span', '⚠'), h('span',
        'І ми не заявляємо, що дані не зберігаються ніде. Журнали OpenAI для контролю зловживань живуть до 30 днів, і вимкнути це ми не можемо.')),
      standalone ? h('p.tiny', 'Ці налаштування стануть доступні після початку маршруту.') : null,
    )),
  );
}

export function SettingsScreen({ state, onBack, onChangeMode, onDeleteRecording, onWipe, onRestart, hasRecording, providerMode, unlockAll, onToggleUnlock }) {
  let dialog = null;
  const root = h('.screen');

  const openSheet = (node) => { dialog = node; root.appendChild(node); };
  const closeSheet = () => { if (dialog) { dialog.remove(); dialog = null; } };

  const confirmWipe = () => openSheet(sheet({
    title: 'Видалити всі дані?',
    body: h('div',
      h('p', 'Буде видалено: онбординг, вибраний режим, прогрес маршруту, збережені фрази, журнал подій і будь-які метадані записів.'),
      h('p.tiny', { style: { marginBottom: 0 } }, 'Це незворотно. Застосунок повернеться до стартового екрана.'),
    ),
    onClose: closeSheet,
    actions: [
      h('button.btn.btn--danger', { type: 'button', onclick: () => { closeSheet(); onWipe(); } }, 'Так, видалити все'),
      h('button.btn.btn--quiet', { type: 'button', onclick: closeSheet }, 'Скасувати'),
    ],
  }));

  const evCount = readLog().length;

  addKids(root,
    topbar({ onBack, title: 'Налаштування' }),
    h('.flow.pad-bottom', h('.wrap',
      h('h3', { style: { marginTop: '16px' } }, 'Режим'),
      ...MODES.map(m => h('button.choice', {
        type: 'button', 'aria-pressed': state.mode === m.v ? 'true' : 'false',
        onclick: () => onChangeMode(m.v),
      }, h('.choice__dot'), h('.choice__body', h('b', m.label), h('span', m.hint)))),

      h('h3', { style: { marginTop: '22px' } }, 'Приватність'),
      h('.card',
        h('.kv', h('span', 'Зберігати аудіо після розбору'), h('b', 'Ні')),
        h('.kv', h('span', 'Режим провайдерів'), h('b', providerMode === 'mock' ? 'демо (без ключів)' : 'сервер')),
        h('.kv', h('span', 'Подій у журналі'), h('b', String(evCount) + (providerMode === 'http' ? ' · надсилаються' : ' · лише локально'))),
        h('.kv', h('span', 'Сховище браузера'), h('b', storageAvailable() ? 'доступне' : 'недоступне')),
      ),
      h('button.btn.btn--ghost.btn--center', { type: 'button', onclick: () => location.hash = '#/privacy' }, 'Повний текст про голос і дані'),

      h('hr.hr'),

      h('h3', 'Для показу'),
      h('button.choice', {
        type: 'button', 'aria-pressed': unlockAll ? 'true' : 'false', onclick: onToggleUnlock,
      }, h('.choice__dot'), h('.choice__body',
        h('b', 'Відкрити всі готові дні'),
        h('span', 'Зазвичай день відкривається після попереднього, а наступна тема — після сьомого дня. Увімкни, щоб показати комусь усі сім днів і всі теми одразу.'))),

      h('hr.hr'),

      h('h3', 'Застосунок на телефоні'),
      installBlock(),

      h('hr.hr'),

      h('h3', 'Мої дані'),
      hasRecording
        ? h('button.btn.btn--danger', { type: 'button', style: { marginBottom: '10px' }, onclick: onDeleteRecording }, 'Видалити поточний запис')
        : h('p.tiny', 'Зараз немає збереженого запису — аудіо видаляється одразу після розбору.'),
      h('button.btn.btn--ghost.btn--center', { type: 'button', style: { marginBottom: '10px' }, onclick: onRestart }, 'Почати демонстрацію спочатку'),
      h('button.btn.btn--danger', { type: 'button', onclick: confirmWipe }, 'Видалити всі мої дані'),
      h('p.caption', { style: { marginTop: '12px' } },
        '«Почати спочатку» скидає прогрес, але лишає вибраний режим. «Видалити всі дані» стирає геть усе, включно з журналом подій.'),

      h('hr.hr'),
      versionBlock(),
      siteFoot(),
    )),
  );
  return root;
}

function installBlock() {
  const help = h('div', { hidden: true },
    h('p.tiny', { style: { marginTop: '10px' } },
      h('b', 'iPhone: '), 'відкрий у Safari → «Поділитися» → «На екран Home» → «Додати».'),
    h('p.tiny', h('b', 'Android: '), 'меню Chrome → «Додати на головний екран».'),
    h('p.caption', { style: { marginBottom: 0 } },
      'Потрібне HTTPS-з\'єднання. У вбудованому прев\'ю встановлення недоступне.'),
  );
  const btn = h('button.btn.btn--ghost.btn--center', {
    type: 'button',
    onclick: () => {
      const native = window.__SIA_INSTALL__ && window.__SIA_INSTALL__();
      if (!native) help.hidden = false;
    },
  }, 'Додати на головний екран');
  return h('div', btn, help);
}

export function ProgressScreen({ state, onBack, providerMode }) {
  const done = state.completedDays || [];
  const lesson = (state.lessons && state.lessons['3']) || {};
  const phrases = state.savedPhrases || [];
  return h('.screen',
    topbar({ onBack, title: 'Мій прогрес' }),
    h('.flow.pad-bottom', h('.wrap',
      h('p.eyebrow', { style: { marginTop: '18px' } }, 'Тихо, без балів'),
      h('h1', { style: { fontSize: '1.9rem' } }, 'Мій ', h('em', 'прогрес.')),
      h('.metric-row',
        h('.metric', h('b', String(done.length)), h('span', 'із семи днів пройдено')),
        h('.metric',
          h('b', lesson.speechMs ? Math.round(lesson.speechMs / 1000) : '—'),
          h('span', lesson.speechMs ? 'секунд мовлення, день 3' : 'день 3 — без заміру')),
      ),
      h('p.caption', { style: { marginTop: '-4px' } },
        'Прогрес мовлення порівнюватиметься між днем 3 і днем 7 — це дві однакові відкриті відповіді. Повторення за диктором з дня 1 у це порівняння не входить.'),

      h('p.eyebrow', { style: { marginTop: '22px' } }, 'Збережені фрази'),
      phrases.length
        ? h('div', ...phrases.map(p => h('.layer.layer--you', { style: { marginBottom: '10px' } },
            h('p', { style: { marginBottom: '4px', fontFamily: 'var(--font-serif)', fontSize: '1.08rem' } }, p.text),
            h('.tiny', { style: { opacity: .8 } }, `день ${p.day}`))))
        : h('p.muted', 'Поки що порожньо. Фраза зберігається в кінці уроку.'),

      h('p.eyebrow', { style: { marginTop: '22px' } }, 'Чим перевіряються твої відповіді'),
      // Раніше тут стояв НЕЗМІННИЙ текст «справжнього AI ще немає» — і
      // він лишався на екрані навіть тоді, коли AI вже працював. Екран,
      // що описує не те, що відбувається, гірший за відсутній.
      h('p.tiny', providerMode === 'http'
        ? 'Розпізнавання голосу й мовний розбір роблять моделі OpenAI. Якщо зв\u2019язку немає або AI тимчасово вимкнений, урок усе одно доходить до кінця — перевіряє набір простих правил у телефоні, і на екрані це підписано.'
        : 'Зараз працює демо-режим: розпізнавання показує заздалегідь написаний текст, а розбір іде на списку простих правил і ловить не кожну помилку. На екранах, де це має значення, застосунок каже про це прямо.'),
    )),
  );
}

/* ---------------- Яка версія працює (A7) ----------------
 *
 * Навіщо це на екрані. Тестувальник, який повідомляє про помилку, має
 * могти назвати версію; інакше ми шукаємо в коді, якого в нього немає.
 * І друге: застосунок — PWA, тож стара оболонка здатна пережити
 * викочування нової. Кнопка нижче порівнює те, що в браузері, з тим,
 * що лежить на сервері, і каже чесно одну з трьох речей — збігається,
 * застаріло, або «порівняти нема з чим».
 */
function versionBlock() {
  const info = buildInfo();
  const line = h('p.tiny', { style: { marginBottom: '8px' } },
    h('b', 'Версія: '), buildLabel(info),
    isDirty(info) ? ' — збірка з незакомічених змін' : '');

  const verdict = h('p.caption', { style: { marginTop: '8px', marginBottom: 0 } }, '');
  const refresh = h('button.btn.btn--ghost.btn--center',
    { type: 'button', hidden: true, style: { marginTop: '10px' } },
    'Оновити до останньої версії');
  refresh.onclick = () => { refresh.disabled = true; forceRefresh(); };

  const btn = h('button.btn.btn--ghost.btn--center', { type: 'button' },
    'Перевірити, чи є новіша версія');
  btn.onclick = async () => {
    btn.disabled = true;
    verdict.textContent = 'Перевіряю…';
    const live = await fetchLiveBuild();
    btn.disabled = false;
    switch (compareBuilds(info, live)) {
      case 'same':
        verdict.textContent = 'У тебе остання версія.';
        break;
      case 'stale':
        verdict.textContent = `На сервері вже ${buildLabel(live)}. У браузері лишилася стара копія.`;
        refresh.hidden = false;
        break;
      default:
        // Саме так, а не «все гаразд»: ми справді не знаємо.
        verdict.textContent = 'Перевірити не вдалося: немає зв\u2019язку або застосунок запущено з коду, без збірки.';
    }
  };

  return h('div',
    h('h3', 'Версія застосунку'),
    line,
    btn,
    refresh,
    verdict,
  );
}
