// Маршрут «Помітити, що вже є», день 2 — «Не забувай». Режим template.
//
// Рамка вчить «I'm thankful for…, because…». Друга половина важливіша за
// першу: без «because» виходить список, який нічого не робить. Причина
// змушує подивитися на річ уважніше, ніж «дякую за все».

export const LESSON_JOY2 = {
  route: 'joy-7',
  day: 2,
  kind: 'template',
  passageId: 'psa102.2',
  title: 'Не забувай',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'template',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Учора ти назвав одну добру річ. Сьогодні скажеш, за що саме вдячний і чому — і це вже буде твоє речення, а не повторення за диктором.',
    open: 'Учора ти назвав одну добру річ. Сьогодні скажеш, за що саме вдячний і чому — і це вже буде твоє речення, а не повторення за диктором.',
  },

  lifeQuestion: 'Що в твоєму житті є такого, чого ти зазвичай не помічаєш?',
  lifeQuestionNote: 'Найчастіше це те, що було завжди: чиясь присутність, своє ліжко, тиша ввечері. Помічається аж тоді, коли зникає.',

  targets: [
    {
      id: 'thankfulfor', en: "I'm thankful for…", uk: 'Я вдячний за…',
      note: 'Thankful завжди з for: thankful for my family. Не «thankful to» про річ — to вживають про людину.',
      example: "I'm thankful for the quiet in the evening.",
      match: [/\b(i(?:'|’)?m|i\s+am)\s+thankful\s+for\b/i],
    },
    {
      id: 'ialmostforgot', en: 'I almost forgot about it.', uk: 'Я про це майже забув.',
      note: 'Forget about — забути про щось. Без about виходить «забув саму річ», а не «забув про неї».',
      example: "It has been there for years and I almost forgot about it.",
      match: [/\balmost\s+forgot\s+about\b/i],
    },
    {
      id: 'nobodypromised', en: 'Nobody promised me this.', uk: 'Мені цього ніхто не обіцяв.',
      note: 'Promise бере адресата без прийменника: promised me, promised him. Не «promised to me».',
      example: 'I have a place to come back to. Nobody promised me this.',
      match: [/\bnobody\s+promised\s+me\b/i],
    },
  ],

  template: {
    title: 'Збери своє речення',
    lead: 'Обери те, що справді про тебе. Ніхто цього не побачить, крім тебе.',
    frame: [
      { type: 'text', value: "I'm thankful for " },
      { type: 'slot', id: 'gift' },
      { type: 'text', value: ', because ' },
      { type: 'slot', id: 'reason' },
      { type: 'text', value: '.' },
    ],
    slots: {
      gift: {
        label: 'Я вдячний за…',
        options: [
          { en: 'my morning coffee', uk: 'свою ранкову каву' },
          { en: 'a message from a friend', uk: 'повідомлення від друга' },
          { en: 'my own bed', uk: 'своє ліжко' },
          { en: 'the quiet in the evening', uk: 'тишу ввечері' },
          { en: 'my mother’s voice', uk: 'мамин голос' },
          { en: 'work that pays', uk: 'роботу, яка годує' },
        ],
      },
      reason: {
        label: '…тому що',
        options: [
          { en: 'I forget about it every day', uk: 'я про це щодня забуваю' },
          { en: 'nobody promised me this', uk: 'мені цього ніхто не обіцяв' },
          { en: 'it took years to get', uk: 'до цього йшли роки' },
          { en: 'I only notice it when it is gone', uk: 'я помічаю це, лише коли воно зникає' },
          { en: 'it makes the day easier', uk: 'з цим день легший' },
          { en: 'many people do not have it', uk: 'у багатьох цього немає' },
        ],
      },
    },
    hint: 'Це вже твоє речення, а не вправа з підручника. Завтра ти скажеш таке саме без рамки.',
  },

  voicePrompt: {
    christian: 'Скажи це речення вголос англійською. Друга половина важливіша за першу — не проковтни «because».',
    open: 'Скажи це речення вголос англійською. Друга половина важливіша за першу — не проковтни «because».',
  },

  sampleAnswer: {
    text: "I'm thankful for the quiet in the evening, because I only notice it when it is gone.",
    level: 'A2',
    note: 'Одне речення, дві частини. Причина робить усю роботу.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Псалом каже «не забувай». Назви Богові одну річ, про яку ти справді забув, — і не додавай прохань.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Подумай, скільки років у тебе вже є та річ, яку ти щойно назвав. Зазвичай виходить більше, ніж здавалося.',
    },
  },

  step: {
    christian: 'Сьогодні скажи вголос «дякую» за ту саму річ — комусь конкретному, якщо є кому.',
    open: 'Сьогодні скажи вголос «дякую» за ту саму річ — комусь конкретному, якщо є кому.',
  },

  encouragement: [
    'Ти щойно назвав англійською те, що зазвичай лишається без слів.',
    'Завтра — без рамки, своїми словами.',
  ],

  // Демо для mock-режиму: типові помилки — пропущене I'm перед
  // прикметником, третя особа в nobody, пропущений підмет після but.
  demoTranscript: 'I thankful for my own bed, because I almost forget about it every day. Nobody promise me this, but is here every night.',
};
