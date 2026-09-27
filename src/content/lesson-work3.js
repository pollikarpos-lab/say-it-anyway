// Маршрут «Те, що я роблю», день 3 — «Чи це твоє». Перша відкрита
// відповідь. З цього дня рахується прогрес і з ним порівнюється день 7.

export const LESSON_WORK3 = {
  route: 'work-7',
  day: 3,
  kind: 'open',
  passageId: 'ecc9.10',
  title: 'Чи це твоє',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Сьогодні рамки не буде. Скажеш своїми словами, що ти робиш і чи це твоє — двома-трьома реченнями. Саме з цього дня рахується твій прогрес: у сьомий день ти скажеш те саме й почуєш різницю.',
    open: 'Сьогодні рамки не буде. Скажеш своїми словами, що ти робиш і чи це твоє — двома-трьома реченнями. Саме з цього дня рахується твій прогрес: у сьомий день ти скажеш те саме й почуєш різницю.',
  },

  lifeQuestion: 'Що ти робиш — і що з цього справді твоє?',
  lifeQuestionNote: 'Майже в кожній роботі є частина, яку робиш добре й охоче, і частина, яку тягнеш. Назви обидві — це чесніше, ніж відповідь «так» чи «ні».',

  targets: [
    {
      id: 'imgoodat', en: "I'm good at…", uk: 'Я добре вмію…',
      note: 'Good AT, не «good in». Після at іменник або дієслово з -ing: good at fixing, good at maths.',
      example: "I'm good at explaining things to people who are new.",
      match: [/\bgood\s+at\s+\w+/i],
    },
    {
      id: 'partofmyjob', en: 'Part of my job is…', uk: 'Частина моєї роботи — це…',
      note: 'Після is іде -ing або іменник: part of my job is writing, part of my job is paperwork.',
      example: 'Part of my job is answering the same question all day.',
      match: [/\bpart\s+of\s+my\s+(job|work)\s+is\b/i],
    },
    {
      id: 'withmyhands', en: 'with my hands', uk: 'своїми руками',
      note: 'Сталий вислів із присвійним: with my hands, with his hands. Рядок із сьогоднішнього уривка.',
      example: 'I like the days when I work with my hands.',
      match: [/\bwith\s+(my|his|her|their)\s+hands\b/i],
    },
  ],

  sampleAnswer: {
    text: "I work in a small shop and part of my job is paperwork, which I hate. But I'm good at talking to people who come in angry. The days when I work with my hands are the days I go home tired and calm.",
    level: 'A2–B1',
    note: 'Що робиш → що не твоє → що твоє. Три речення, і жодне не про те, що робота ідеальна.',
  },

  voicePrompt: {
    christian: 'Скажи це вголос англійською. Не поспішай і не добирай красивих слів — головне, щоб це було правдою.',
    open: 'Скажи це вголос англійською. Не поспішай і не добирай красивих слів — головне, щоб це було правдою.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: '«Що в силі рука твоя» — про те, що справді можеш, а не про те, що мав би вміти. Назви Богові те, що справді можеш, без применшення.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Зауваж, чого в твоїй відповіді вийшло більше — того, що твоє, чи того, що тягнеш. Обидві відповіді нормальні, але знати її варто.',
    },
  },

  step: {
    christian: 'Сьогодні зроби одну річ із тієї частини, яка твоя. Хоч п’ятнадцять хвилин, але саме її.',
    open: 'Сьогодні зроби одну річ із тієї частини, яка твоя. Хоч п’ятнадцять хвилин, але саме її.',
  },

  encouragement: [
    'Ти щойно розділив свою роботу на дві частини вголос. Мало хто це робить.',
    'Це перша відповідь своїми словами — з нею й порівняємо сьомий день.',
  ],

  // Демо для mock-режиму: good in, пропущений артикль, третя особа,
  // enjoy + to.
  demoTranscript: 'I work in small shop and part of my job is paperwork, which I hate. But I am good in talking with people who come angry. I enjoy to work with my hands, and this days I go home tired but calm.',
};
