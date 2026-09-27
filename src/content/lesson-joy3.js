// Маршрут «Помітити, що вже є», день 3 — «Що справді втішило цього
// тижня». Перша відкрита відповідь. З цього дня рахується прогрес і з
// ним порівнюється день 7.

export const LESSON_JOY3 = {
  route: 'joy-7',
  day: 3,
  kind: 'open',
  passageId: 'ecc3.12-13',
  title: 'Що справді втішило',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Сьогодні рамки не буде. Скажеш своїми словами, що справді втішило тебе цього тижня — двома-трьома реченнями. Саме з цього дня рахується твій прогрес: у сьомий день ти скажеш те саме й почуєш різницю.',
    open: 'Сьогодні рамки не буде. Скажеш своїми словами, що справді втішило тебе цього тижня — двома-трьома реченнями. Саме з цього дня рахується твій прогрес: у сьомий день ти скажеш те саме й почуєш різницю.',
  },

  lifeQuestion: 'Що цього тижня справді втішило — і чому саме воно?',
  lifeQuestionNote: 'Не те, що мало б тішити, а те, що справді втішило. Екклезіяст називає даром їжу, питво й роботу — тобто планку можна ставити дуже низько.',

  targets: [
    {
      id: 'ienjoyed', en: 'I enjoyed…', uk: 'Мені було приємно…',
      note: 'Після enjoy іде -ing: enjoyed walking, enjoyed talking. Ніколи «enjoy to walk».',
      example: 'I enjoyed walking home the long way.',
      match: [/\benjoyed?\s+\w+ing\b/i],
    },
    {
      id: 'smallthing', en: "It's a small thing, but…", uk: 'Це дрібниця, але…',
      note: 'Перед злічуваним іменником в однині потрібен артикль: a small thing. І обов’язково it’s, а не просто «is».',
      example: "It's a small thing, but I thought about it all evening.",
      match: [/\b(it(?:'|’)?s|it\s+is)\s+a\s+small\s+thing\b/i],
    },
    {
      id: 'mademyday', en: 'It made my day.', uk: 'Це зробило мій день.',
      note: 'Сталий вислів. Made — минулий час, бо день уже був. Не «it does my day».',
      example: 'She remembered my name and it made my day.',
      match: [/\bmade\s+my\s+day\b/i],
    },
  ],

  sampleAnswer: {
    text: 'I enjoyed walking home through the park after work on Tuesday. It was warm and nobody needed anything from me. It is a small thing, but it made my day.',
    level: 'A2–B1',
    note: 'Що саме → як це було → чому це мало значення. Три речення, і жодне не про велику подію.',
  },

  voicePrompt: {
    christian: 'Скажи це вголос англійською. Не поспішай і не добирай красивих слів — головне, щоб це було правдою.',
    open: 'Скажи це вголос англійською. Не поспішай і не добирай красивих слів — головне, щоб це було правдою.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Екклезіяст називає даром найбуденніше: поїв, попрацював, і було добре. Подякуй саме за буденне, без пояснень, чому воно варте подяки.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Подумай, чи ти помітив це тоді, коли воно відбувалося, — чи аж зараз, коли шукав, що сказати.',
    },
  },

  step: {
    christian: 'Сьогодні зроби одну таку саму дрібницю навмисно. Не заради результату — просто щоб вона була.',
    open: 'Сьогодні зроби одну таку саму дрібницю навмисно. Не заради результату — просто щоб вона була.',
  },

  encouragement: [
    'Ти щойно сказав англійською те, що зазвичай узагалі не промовляють.',
    'Це перша відповідь своїми словами — з нею й порівняємо сьомий день.',
  ],

  // Демо для mock-режиму: enjoy to walk, пропущений підмет і артикль,
  // третя особа в make.
  demoTranscript: 'This week I enjoy to walk in the park after work. Is small thing, but it make my day. I don’t remember when I notice it last time.',
};
