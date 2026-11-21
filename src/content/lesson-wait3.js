// Маршрут «Чекати й не знати», день 3 — «Як довго ще?». Відкрита відповідь.
//
// Опорний день: цю відповідь людина порівнюватиме із собою на сьомий день.

export const LESSON_WAIT3 = {
  route: 'wait-7',
  day: 3,
  kind: 'open',
  passageId: 'psa12.2-3',
  title: 'Як довго ще?',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Давид прямо питає Бога: «Доки?» — і в цих рядках не отримує відповіді. Сьогодні ти вперше скажеш своїми словами, на що чекаєш зараз і як тобі з цим. Через тиждень ми повернемося до цієї відповіді й порівняємо.',
    open: 'У цьому давньому тексті одне питання звучить чотири рази поспіль: «Доки? Як довго?» Сьогодні ти вперше скажеш своїми словами, на що чекаєш зараз і як тобі з цим. Через тиждень ти повернешся до цієї відповіді й порівняєш.',
  },

  lifeQuestion: 'На що ти чекаєш зараз — і що найважче в тому, щоб не знати?',
  lifeQuestionNote: 'Це опорна відповідь: на сьомий день ти відповіси на це саме питання ще раз. Говори про теперішнє, тобто про те, що відбувається саме цими днями.',

  targets: [
    {
      id: 'ivebeenwaiting', en: 'I’ve been waiting for…', uk: 'Я чекаю вже…',
      note: 'Have been + -ing — коли щось почалося в минулому і триває досі. Після нього for + скільки часу: I’ve been waiting for two months. Не «I wait two months».',
      example: 'I’ve been waiting for two months.',
      match: [/\bi(?:'|’)?ve\s+been\s+waiting\b/i, /\bi\s+have\s+been\s+waiting\b/i],
    },
    {
      id: 'theworstpartisnotknowing', en: 'The worst part is not knowing…', uk: 'Найгірше — не знати…',
      note: 'Після is — knowing, з -ing: not knowing. Так англійською кажуть саме про невизначеність.',
      example: 'The worst part is not knowing how long it will take.',
      match: [/\bthe\s+worst\s+part\s+is\s+not\s+knowing\b/i],
    },
    {
      id: 'itrynotto', en: 'I try not to…', uk: 'Я намагаюся не…',
      note: 'Not стоїть перед to: I try not to check, а не I try to not check і не I don’t try to check — це вже інший зміст.',
      example: 'I try not to think about it at night.',
      match: [/\bi\s+try\s+not\s+to\b/i],
    },
  ],

  sampleAnswer: {
    text: 'I’ve been waiting for my work permit for seven months. The worst part is not knowing how long it will take. I try not to check the website every day, but I still do.',
    level: 'A2–B1',
    note: 'На що і скільки вже → що найважче → як ти з цим справляєшся. Три речення.',
  },

  voicePrompt: {
    christian: 'Скажи це вголос англійською. Не треба звучати спокійнішим, ніж ти є: головне, щоб це було правдою.',
    open: 'Скажи це вголос англійською. Не треба звучати спокійнішим, ніж ти є: головне, щоб це було правдою.',
  },

  practice: {
    christian: { title: 'Коротка молитва', body: 'Господи, доки? Я питаю так, як питав Давид. Я не знаю відповіді, але не мовчу перед Тобою.' },
    open: { title: 'Хвилина для себе', body: 'Скажи собі тихо: «Я не знаю, скільки ще». Це правда. Побудь із цим хвилину й не поспішай нічого вирішувати.' },
  },

  step: {
    christian: 'Сьогодні запиши одним реченням, на що ти чекаєш і скільки вже. Тільки факт, без висновків.',
    open: 'Сьогодні запиши одним реченням, на що ти чекаєш і скільки вже. Тільки факт, без висновків.',
  },

  encouragement: [
    'Ти щойно сказав англійською про невизначеність — а про неї важко говорити навіть рідною мовою.',
    'Ця відповідь збережеться: через тиждень буде з чим порівняти.',
  ],

  // Типова відповідь рівня A2 з помилками, які роблять україномовні.
  demoTranscript: 'I waiting for my work permit seven months. The worst part is not know when. I try to not check website every day but I still checking.',
};
