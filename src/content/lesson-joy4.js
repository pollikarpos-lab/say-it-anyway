// Маршрут «Помітити, що вже є», день 4 — «День, який ти пам'ятаєш
// добрим». Минулий час.
//
// Важливо, що текст дня — «подяку складайте за все», а не «за добре».
// Тому й запитання не про ідеальний день: найчастіше добре пам'ятається
// той, у якому було важко, і хтось поряд.

export const LESSON_JOY4 = {
  route: 'joy-7',
  day: 4,
  kind: 'open',
  passageId: '1th5.16-18',
  title: 'День, який ти пам’ятаєш добрим',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Сьогодні про минуле — один конкретний день. Мовна складність дня теж у цьому: доведеться говорити в минулому часі, а це саме те, де найчастіше плутаються.',
    open: 'Сьогодні про минуле — один конкретний день. Мовна складність дня теж у цьому: доведеться говорити в минулому часі, а це саме те, де найчастіше плутаються.',
  },

  lifeQuestion: 'Який день ти пам’ятаєш добрим — і що в ньому було?',
  lifeQuestionNote: 'Не обов’язково легкий. Дуже часто найкраще пам’ятаються дні, у яких було важко, але хтось був поруч.',

  targets: [
    {
      id: 'irememberday', en: 'I remember the day when…', uk: 'Я пам’ятаю день, коли…',
      note: 'Рамка спогаду. Після when іде ціле речення в минулому: the day when we moved.',
      example: 'I remember the day when we moved into the new flat.',
      match: [/\bremember\s+the\s+day\s+when\b/i],
    },
    {
      id: 'evenwhen', en: 'even when it was hard', uk: 'навіть коли було важко',
      note: 'Even when — «навіть тоді, коли». Ставиться перед цілим реченням, не перед одним словом.',
      example: 'Even when it was hard, we were laughing.',
      match: [/\beven\s+(when|though)\b/i],
    },
    {
      id: 'gratefulfor', en: 'I was grateful for…', uk: 'Я був вдячний за…',
      note: 'Grateful, як і thankful, завжди з for. І was, бо йдеться про той день, а не про зараз.',
      example: 'I was grateful for the people who came without being asked.',
      match: [/\bwas\s+grateful\s+for\b/i],
    },
  ],

  sampleAnswer: {
    text: 'I remember the day when we moved into the new flat. It was a hard day and we carried boxes until midnight. Even when it was hard, we were laughing, and I was grateful for the friends who came without being asked.',
    level: 'A2–B1',
    note: 'Який день → що в ньому було важкого → і за що ти все одно вдячний. Минулий час у кожному реченні.',
  },

  voicePrompt: {
    christian: 'Говори в минулому часі — це було тоді. Якщо форма дієслова загубиться, не зупиняйся: саме це ми потім і розберемо.',
    open: 'Говори в минулому часі — це було тоді. Якщо форма дієслова загубиться, не зупиняйся: саме це ми потім і розберемо.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Сказано «подяку складайте за все», а не «за все добре». Подякуй за той день цілком — разом із тим, що в ньому було важким.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Зауваж, чи згаданий день був легким. Найчастіше — ні. І все одно він пам’ятається добрим.',
    },
  },

  step: {
    christian: 'Сьогодні напиши одній людині з того дня. Не про справи — просто що ти його пам’ятаєш.',
    open: 'Сьогодні напиши одній людині з того дня. Не про справи — просто що ти його пам’ятаєш.',
  },

  encouragement: [
    'Розповісти про минуле іншою мовою важче, ніж про теперішнє. Ти це зробив.',
    'Завтра — про те, що залежить від тебе.',
  ],

  // Демо для mock-режиму: теперішній час у розповіді про минуле,
  // пропущений артикль, третя особа.
  demoTranscript: 'I remember the day when we move to new flat. It was hard day, we carry boxes until midnight. But even when it was hard, I was grateful for my friends who help us.',
};
