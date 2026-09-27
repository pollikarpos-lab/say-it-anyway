// Маршрут «Те, що я роблю», день 2 — «Покласти свої чини». Режим template.
//
// Рамка вчить «I want to…, but I'm afraid…». Конструкція проста, а
// робота, яку вона робить, ні: більшість уперше чує від себе обидві
// половини одночасно. Зазвичай людина каже або першу, або другу.

export const LESSON_WORK2 = {
  route: 'work-7',
  day: 2,
  kind: 'template',
  passageId: 'pro16.3',
  title: 'Покласти свої чини',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'template',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Учора ти назвав свою роботу. Сьогодні скажеш, чого хочеш і що зупиняє — обидві половини в одному реченні.',
    open: 'Учора ти назвав свою роботу. Сьогодні скажеш, чого хочеш і що зупиняє — обидві половини в одному реченні.',
  },

  lifeQuestion: 'Що ти хотів би робити — і що тебе зупиняє?',
  lifeQuestionNote: 'Не «мрія життя». Одна конкретна річ, яку ти відкладаєш уже довго й точно знаєш, яку саме.',

  targets: [
    {
      id: 'iwantto', en: 'I want to…', uk: 'Я хочу…',
      note: 'Після want завжди to: I want to start, I want to learn. Без to речення розсипається.',
      example: 'I want to start teaching online.',
      match: [/\bi\s+want\s+to\s+\w+/i],
    },
    {
      id: 'afraidof', en: "I'm afraid of…", uk: 'Я боюся…',
      note: 'Afraid OF + іменник або -ing: afraid of failing. Форма «afraid to fail» теж правильна, але каже трохи інше: перша про саму річ, друга про те, щоб її робити.',
      example: "I'm afraid of starting and stopping again.",
      match: [/\bafraid\s+of\s+\w+/i],
    },
    {
      id: 'firststep', en: 'the first step', uk: 'перший крок',
      note: 'Перед порядковим числівником завжди the: the first step, the second time.',
      example: 'I know the first step, I just do not take it.',
      match: [/\bthe\s+first\s+step\b/i],
    },
  ],

  template: {
    title: 'Збери своє речення',
    lead: 'Обери те, що справді про тебе. Ніхто цього не побачить, крім тебе.',
    frame: [
      { type: 'text', value: 'I want to ' },
      { type: 'slot', id: 'wish' },
      { type: 'text', value: ", but I'm afraid of " },
      { type: 'slot', id: 'fear' },
      { type: 'text', value: '.' },
    ],
    slots: {
      wish: {
        label: 'Я хочу…',
        options: [
          { en: 'start my own thing', uk: 'почати своє' },
          { en: 'change my job', uk: 'змінити роботу' },
          { en: 'learn a new skill', uk: 'навчитися нового' },
          { en: 'ask for more money', uk: 'попросити більше грошей' },
          { en: 'say no more often', uk: 'частіше казати «ні»' },
          { en: 'finish what I started', uk: 'дороблю те, що почав' },
        ],
      },
      fear: {
        label: '…але боюся',
        options: [
          { en: 'failing again', uk: 'знову не вийде' },
          { en: 'looking stupid', uk: 'виглядати дурнем' },
          { en: 'losing what I have', uk: 'втратити те, що є' },
          { en: 'starting and stopping', uk: 'почати й кинути' },
          { en: 'what people will say', uk: 'що скажуть люди' },
          { en: 'being too late', uk: 'що вже пізно' },
        ],
      },
    },
    hint: 'Це вже твоє речення, а не вправа з підручника. Завтра ти скажеш таке саме без рамки.',
  },

  voicePrompt: {
    christian: 'Скажи це речення вголос англійською. Обидві половини — і бажання, і страх.',
    open: 'Скажи це речення вголос англійською. Обидві половини — і бажання, і страх.',
  },

  sampleAnswer: {
    text: "I want to start my own thing, but I'm afraid of starting and stopping.",
    level: 'A2',
    note: 'Одне речення, дві половини. Більшість каже лише одну з них.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Приповість каже: спершу покласти, потім стане міцно. Поклади те, що щойно назвав, — разом зі страхом, не окремо від нього.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Подивись на свій страх ще раз і спитай: це прогноз чи спогад? Найчастіше він описує те, що вже колись сталося.',
    },
  },

  step: {
    christian: 'Сьогодні запиши перший крок однією фразою. Не роби його — просто запиши.',
    open: 'Сьогодні запиши перший крок однією фразою. Не роби його — просто запиши.',
  },

  encouragement: [
    'Бажання і страх в одному реченні — це вже майже план.',
    'Завтра — без рамки, своїми словами.',
  ],

  // Демо для mock-режиму: want без to, afraid to замість afraid of,
  // пропущений артикль перед порядковим, третя особа.
  demoTranscript: 'I want start my own thing, but I am afraid to fail again. I know first step, but every time something stop me.',
};
