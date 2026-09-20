// Маршрут «Хто я, коли всі попереду», день 2 — «Я заздрив». Режим template.
//
// Рамка вчить конструкцію «I feel … when I see …» — найпростіший спосіб
// сказати про почуття, не оголошуючи його рисою характеру. Не «я
// заздрісний», а «я відчуваю це, коли бачу ось таке». Різниця між
// вироком собі й описом ситуації.
//
// Другий сенс той самий, що й у другому дні інших маршрутів: змусити
// назвати КОНКРЕТНО. «Мені погано від соцмереж» — туман. «Мені тісно в
// грудях, коли я бачу чужі відпустки» — з цим уже можна щось робити.

export const LESSON_CMP2 = {
  route: 'compare-7',
  day: 2,
  kind: 'template',
  passageId: 'psa72.2-3',
  title: 'Я заздрив',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'template',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Учора ти визнав, що порівнюєш. Сьогодні скажеш, що саме при цьому відчуваєш — і це вже буде твоє речення, а не повторення за диктором.',
    open: 'Учора ти визнав, що порівнюєш. Сьогодні скажеш, що саме при цьому відчуваєш — і це вже буде твоє речення, а не повторення за диктором.',
  },

  lifeQuestion: 'Чиє життя найважче дивитися — і що саме в ньому зачіпає?',
  lifeQuestionNote: 'Найчастіше зачіпає не успіх, а легкість: здається, що їм це далося без зусиль. Зауваж, чи так і в тебе.',

  targets: [
    {
      id: 'ifeelwhen', en: 'I feel … when I see …', uk: 'Я відчуваю…, коли бачу…',
      note: 'Дві частини, і друга рятує першу: ти описуєш ситуацію, а не оголошуєш себе заздрісною людиною. Після when I see йде іменник або -ing.',
      example: 'I feel small when I see my classmates buying apartments.',
      match: [/\bi\s+feel\s+\w+(\s+\w+)?\s+when\s+i\s+see\b/i],
    },
    {
      id: 'jealous', en: "I'm jealous, and that's honest.", uk: 'Я заздрю, і це чесно.',
      note: 'Jealous — прикметник, тому потрібне I\'m, а не «I jealous». Друга половина не виправдовує, а називає річ своїм ім\'ям.',
      example: "I'm jealous, and that's honest. But I don't want his life.",
      match: [/\b(i(?:'|’)?m|i\s+am)\s+jealous\b/i],
    },
    {
      id: 'lookseasy', en: 'It looks easy for them.', uk: 'Їм це наче легко.',
      note: 'Looks + прикметник, без like: «it looks easy», не «it looks like easy». Easy for them — легко саме для них.',
      example: 'They post one photo and it looks easy for them.',
      match: [/\blooks\s+easy\s+for\s+(them|him|her)\b/i],
    },
  ],

  template: {
    title: 'Збери своє речення',
    lead: 'Обери те, що справді про тебе. Ніхто цього не побачить, крім тебе.',
    frame: [
      { type: 'text', value: 'I feel ' },
      { type: 'slot', id: 'feeling' },
      { type: 'text', value: ' when I see ' },
      { type: 'slot', id: 'trigger' },
      { type: 'text', value: '.' },
    ],
    slots: {
      feeling: {
        label: 'Я відчуваю…',
        options: [
          { en: 'small', uk: 'себе малим' },
          { en: 'behind', uk: 'що відстаю' },
          { en: 'jealous', uk: 'заздрість' },
          { en: 'tired', uk: 'втому' },
          { en: 'angry at myself', uk: 'злість на себе' },
          { en: 'like a beginner', uk: 'себе початківцем' },
        ],
      },
      trigger: {
        label: '…коли бачу ось що',
        options: [
          { en: 'other people’s photos', uk: 'чужі фото' },
          { en: 'my classmates succeeding', uk: 'успіхи однокласників' },
          { en: 'someone younger than me', uk: 'когось молодшого за себе' },
          { en: 'people who started later', uk: 'тих, хто почав пізніше' },
          { en: 'my old friends’ news', uk: 'новини старих друзів' },
          { en: 'someone doing my dream', uk: 'когось на моєму місці мрії' },
        ],
      },
    },
    hint: 'Це вже твоє речення, а не вправа з підручника. Завтра ти скажеш таке саме без рамки.',
  },

  voicePrompt: {
    christian: 'Скажи це речення вголос англійською. Не поспішай — автор псалма теж не поспішав зізнаватися.',
    open: 'Скажи це речення вголос англійською. Не поспішай — сказати це один раз уголос важче, ніж здається.',
  },

  sampleAnswer: {
    text: 'I feel behind when I see people who started later than me.',
    level: 'A2',
    note: 'Одне речення, дві частини. Більше сьогодні не треба.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Автор псалма сказав Богові прямо: я заздрив, і ноги мої мало не послизнулися. Скажи так само прямо, без пояснень і без обіцянок виправитися.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Заздрість зазвичай показує, чого ти насправді хочеш. Подивись на своє речення ще раз — і спитай себе, чого саме.',
    },
  },

  step: {
    christian: 'Сьогодні напиши одній людині, якій ти заздриш, щось добре. Без підтексту — просто те, що справді думаєш про її роботу.',
    open: 'Сьогодні напиши одній людині, якій ти заздриш, щось добре. Без підтексту — просто те, що справді думаєш про її роботу.',
  },

  encouragement: [
    'Ти щойно сказав англійською те, що більшість не каже навіть про себе.',
    'Завтра — без рамки, своїми словами.',
  ],

  // Демо для mock-режиму: типові помилки — пропущене I'm перед
  // прикметником, «feel myself», артикль і like після looks.
  demoTranscript: 'I feel myself small when I see other people photos. Honestly I jealous. It looks like easy for them, but I not know their life.',
};
