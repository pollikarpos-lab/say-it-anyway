// Маршрут «Те, що я досі ношу», день 3 — «Кого саме». Перша відкрита
// відповідь. З цього дня рахується прогрес, і саме з нею порівнюється
// день 7 — тому питання має бути таким, на яке можна відповісти і
// сьогодні, і через тиждень, отримавши різне.

export const LESSON_FORG3 = {
  route: 'forgive-7',
  day: 3,
  kind: 'open',
  passageId: 'mat18.21-22',
  title: 'Кого саме',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Сьогодні рамки не буде. Скажеш своїми словами, кого тобі найважче простити і чому — двома-трьома реченнями. Саме з цього дня рахується твій прогрес: у сьомий день ти скажеш те саме й почуєш різницю.',
    open: 'Сьогодні рамки не буде. Скажеш своїми словами, кого тобі найважче простити і чому — двома-трьома реченнями. Саме з цього дня рахується твій прогрес: у сьомий день ти скажеш те саме й почуєш різницю.',
  },

  lifeQuestion: 'Кого тобі найважче простити — і що робить це важким саме зараз?',
  lifeQuestionNote: 'Друга половина питання важливіша. Не «він погано вчинив», а що заважає ТОБІ: він не вибачився, ви бачитеся щодня, він навіть не знає. Це різні перешкоди.',

  targets: [
    {
      id: 'hardtoforgive', en: 'It’s hard to forgive …', uk: 'Мені важко простити…',
      note: 'Конструкція «it’s hard to + дієслово»: it’s hard to forgive, it’s hard to say. Не «it’s hard forgiving» і не «I have hard».',
      example: 'It’s hard to forgive someone who does not think they did anything.',
      match: [/\b(it(?:'|’)?s|it\s+is)\s+hard\s+to\s+forgive\b/i],
    },
    {
      id: 'neverapologised', en: 'He never apologised.', uk: 'Він так і не вибачився.',
      note: 'Apologise — вибачатися самому (не «вибачати»). Американське написання apologize, британське apologise — обидва правильні.',
      example: 'Two years passed and he never apologised.',
      match: [/\b(he|she|they)\s+never\s+apolog(?:ise|ize)d\b/i],
    },
    {
      id: 'dontknowhow', en: 'I don’t know how to let it go.', uk: 'Я не знаю, як це відпустити.',
      note: 'Let go — відпустити; «let it go» із займенником усередині. І «how to + дієслово»: how to let, how to say. Не «how I can to».',
      example: 'I want to move on, but I don’t know how to let it go.',
      match: [/\bhow\s+to\s+let\s+(?:it|this|that)\s+go\b/i],
    },
  ],

  sampleAnswer: {
    text: 'It’s hard to forgive my older brother. We had an argument four years ago and he never apologised. We still see each other at family dinners and we talk about nothing. I don’t know how to let it go.',
    level: 'A2–B1',
    note: 'Хто → що сталося → що відбувається зараз → що саме важко. Жодного слова про те, що він погана людина.',
  },

  voicePrompt: {
    christian: 'Скажи це вголос англійською. Не добирай красивих слів — головне, щоб це було правдою.',
    open: 'Скажи це вголос англійською. Не добирай красивих слів — головне, щоб це було правдою.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Петро питав про межу й сам назвав число. Спитай себе чесно: а ти який лік ведеш? Не відповідай одразу.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Ти щойно назвав людину вголос. Зауваж, що від цього нічого страшного не сталося.',
    },
  },

  step: {
    christian: 'Сьогодні згадай одну річ, яку та людина зробила доброго. Не щоб виправдати її — просто щоб побачити, що список не складається з одного пункту.',
    open: 'Сьогодні згадай одну річ, яку та людина зробила доброго. Не щоб виправдати її — просто щоб побачити, що список не складається з одного пункту.',
  },

  encouragement: 'Це була перша твоя відкрита відповідь у цьому маршруті. Запам’ятай, як це звучало — у неділю почуєш різницю.',

  demoTranscript: 'Is hard to forgive my brother. We have argument four years ago and he never say sorry. We still see on family dinner but we talk about nothing. I dont know how let it go.',
};
