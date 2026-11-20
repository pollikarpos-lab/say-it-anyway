// Маршрут «Втома», день 7 — «Що змінилося за тиждень». Монолог.
//
// Фінал нічого не обіцяє: зразкова відповідь починається з «I’m still
// tired». Це свідоме рішення теми — втома за тиждень нікуди не дінеться,
// і застосунок не вдаватиме протилежного.

export const LESSON_TIRED7 = {
  route: 'tired-7',
  day: 7,
  kind: 'monologue',
  // Текст обіцяє 60–90 секунд — межа стоїть поруч із обіцянкою.
  maxRecordingMs: 90_000,
  passageId: 'gen2.2-3',
  title: 'Що змінилося за тиждень',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Бог завершив працю — і зупинився. Відпочинок вписаний у саму розповідь про створення світу. Сьогодні ти говориш 60–90 секунд без підказок: як ти зараз порівняно з третім днем. Тема не обіцяє, що втома минула, і ти не мусиш цього казати.',
    open: 'У давній розповіді про створення світу робота завершується, і настає відпочинок. Сьогодні ти говориш 60–90 секунд без підказок: як ти зараз порівняно з третім днем. Тема не обіцяє, що втома минула, і ти не мусиш цього казати.',
  },

  lifeQuestion: 'Як ти зараз — порівняно з тим, що розповідав на третій день? Що змінилося, а що ні?',
  lifeQuestionNote: 'Це те саме питання, що й на третій день, тільки тепер з оглядом на тиждень. Чесне «майже нічого не змінилося» — теж добра відповідь.',

  targets: [
    {
      id: 'comparedtolastweek', en: 'Compared to last week,…', uk: 'Порівняно з минулим тижнем…',
      note: 'Можна compared to або compared with, обидва правильні. Після коми — звичайне речення.',
      example: 'Compared to last week, I sleep a little better.',
      match: [/\bcompared\s+(?:to|with)\s+last\s+week\b/i],
    },
    {
      id: 'imstill', en: 'I’m still…', uk: 'Я все ще…',
      note: 'Still стоїть після am / is / are: I’m still tired. Не пропускай am: не «I still tired».',
      example: 'I’m still tired most evenings.',
      match: [/\bi(?:'|’)?m\s+still\b/i, /\bi\s+am\s+still\b/i],
    },
    {
      id: 'atleasti', en: 'At least I…', uk: 'Принаймні я…',
      note: 'At least — «принаймні». Так кажуть про маленьку перемогу, не роблячи з неї великої.',
      example: 'At least I asked my sister for help.',
      match: [/\bat\s+least\s+i\b/i],
    },
  ],

  sampleAnswer: {
    text: 'Compared to last week, I’m still tired. I still work six days, and my night shifts are the same. Nothing big has changed. But some small things are different. At least I said it out loud to my sister, and she took the kids on Thursday. At least I spent one evening without my phone, and on Sunday I slept a little longer. I’m still learning to stop. Next week I’ll try again.',
    level: 'A2–B1',
    note: 'Що не змінилося → що вдалося хоч трохи → де ти зараз. Втома нікуди не ділася, і ця відповідь цього не приховує.',
  },

  voicePrompt: {
    christian: 'Говори англійською хвилину або трохи більше. Без підказок і без поспіху. Не треба звітувати про успіхи, просто розкажи, як є.',
    open: 'Говори англійською хвилину або трохи більше. Без підказок і без поспіху. Не треба звітувати про успіхи, просто розкажи, як є.',
  },

  practice: {
    christian: { title: 'Коротка молитва', body: 'Господи, ось мій тиждень: утома, яка нікуди не ділася, і маленькі кроки, які я зробив. Дякую, що мені не треба бути сильнішим, ніж я є.' },
    open: { title: 'Хвилина для себе', body: 'Згадай одну маленьку річ, яку ти зробив для себе цього тижня. Не оцінюй, чи цього достатньо. Просто визнай: це було.' },
  },

  step: {
    christian: 'Обери один день наступного тижня, коли знову зробиш свою маленьку річ для відпочинку.',
    open: 'Обери один день наступного тижня, коли знову зробиш свою маленьку річ для відпочинку.',
  },

  encouragement: [
    'Хвилина англійською без підказок. Тиждень тому це здавалося б неможливим.',
    'Можливо, втома ще з тобою. Але тепер ти вмієш сказати про неї англійською.',
  ],

  // Типова відповідь рівня A2 з помилками, які роблять україномовні.
  demoTranscript: 'Compared with last week I still tired. Nothing big don’t changed. But at least I say to my sister and she take the kids on Thursday.',
};
