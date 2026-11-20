// Маршрут «Втома», день 5 — «Одна маленька річ цього тижня». Майбутнє.
//
// Уривок дня навмисно закінчується тим, що відпочинок перервали. Тому
// третя конструкція — «even if»: план, який враховує, що завадять.

export const LESSON_TIRED5 = {
  route: 'tired-7',
  day: 5,
  kind: 'open',
  passageId: 'mrk6.32-33',
  title: 'Одна маленька річ цього тижня',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Учні таки поїхали відпочивати, а люди їх випередили. Перервали навіть той відпочинок, який запропонував сам Ісус. Але вони однаково поїхали. Сьогодні назви одну конкретну річ, яку ти зробиш цього тижня, щоб відпочити.',
    open: 'Люди з цієї історії таки поїхали відпочивати, а натовп їх випередив. Відпочинок перервали, але вони однаково поїхали. Сьогодні назви одну конкретну річ, яку ти зробиш цього тижня, щоб відпочити.',
  },

  lifeQuestion: 'Яку одну маленьку річ для відпочинку ти зробиш цього тижня — і що може цьому завадити?',
  lifeQuestionNote: 'Одна річ, а не план на все життя. Що конкретніше — день, година, місце, — то краще.',

  targets: [
    {
      id: 'thisweekimgoingto', en: 'This week I’m going to…', uk: 'Цього тижня я збираюся…',
      note: 'Going to — для того, що ти вже вирішив зробити. Не пропускай am: I’m going to, а не I going to.',
      example: 'This week I’m going to sleep one hour longer on Sunday.',
      match: [
        /\bthis\s+week,?\s+i(?:'|’)?m\s+going\s+to\b/i,
        /\bthis\s+week,?\s+i\s+am\s+going\s+to\b/i,
        /\bi(?:'|’)?m\s+going\s+to\b[^.!?]*\bthis\s+week\b/i,
      ],
    },
    {
      id: 'illtryto', en: 'I’ll try to…', uk: 'Я спробую…',
      note: 'Після try обов’язково to: I’ll try to rest, а не I’ll try rest.',
      example: 'I’ll try to leave work on time on Friday.',
      match: [/\bi(?:'|’)?ll\s+try\s+to\b/i, /\bi\s+will\s+try\s+to\b/i],
    },
    {
      id: 'evenif', en: 'Even if…', uk: 'Навіть якщо…',
      note: 'Після even if — теперішній час, хоча мова про майбутнє: even if my boss calls, а не even if my boss will call.',
      example: 'Even if I’m busy, I’ll call my brother on Saturday.',
      match: [/\beven\s+if\b/i],
    },
  ],

  sampleAnswer: {
    text: 'This week I’m going to turn off my phone for one hour on Sunday evening. I’ll try to go for a walk with my wife. Even if someone calls me from work, I won’t answer for this one hour.',
    level: 'A2–B1',
    note: 'Що саме і коли → з ким → що робитимеш, якщо щось завадить. Без обіцянки, що все вийде.',
  },

  voicePrompt: {
    christian: 'Скажи це вголос англійською. Нехай це буде маленька річ, яку ти справді можеш зробити, а не план, який лише гарно звучить.',
    open: 'Скажи це вголос англійською. Нехай це буде маленька річ, яку ти справді можеш зробити, а не план, який лише гарно звучить.',
  },

  practice: {
    christian: { title: 'Коротка молитва', body: 'Господи, ось одна маленька річ, яку я хочу зробити цього тижня. Якщо її перервуть, допоможи мені не опустити руки й спробувати ще раз.' },
    open: { title: 'Хвилина для себе', body: 'Уяви, що ця маленька річ уже зроблена: де ти, що бачиш, що чуєш. Вона не мусить бути ідеальною. Досить того, що вона буде.' },
  },

  step: {
    christian: 'Запиши свою одну річ у календар або в нотатки на телефоні, з днем і годиною.',
    open: 'Запиши свою одну річ у календар або в нотатки на телефоні, з днем і годиною.',
  },

  encouragement: [
    'Ти щойно назвав англійською свій наступний крок, причому в майбутньому часі.',
    'Навіть якщо цей план перервуть, він однаково був сміливим.',
  ],

  // Типова відповідь рівня A2 з помилками, які роблять україномовні.
  demoTranscript: 'This week I going to turn off my phone on Sunday. I will try go to the park with my wife. Even if my boss will call, I don’t answer.',
};
