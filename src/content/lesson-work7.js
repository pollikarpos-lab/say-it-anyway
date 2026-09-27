// Маршрут «Те, що я роблю», день 7 — «Для чого я це роблю». Монолог.
//
// «Хто вірний в найменшому, і в великому вірний» — речення-дзеркало, і
// воно про людину, а не про винагороду. Для фіналу це означає просту
// річ: те, як ти робиш дрібне й непомітне, і є відповіддю на питання
// дня.

export const LESSON_WORK7 = {
  route: 'work-7',
  day: 7,
  kind: 'monologue',
  // Текст обіцяє «півтори хвилини» — межа стоїть поруч із цією обіцянкою.
  maxRecordingMs: 90_000,
  passageId: 'luk16.10',
  title: 'Для чого я це роблю',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Останній день. Говоритимеш довше за всі попередні — півтори хвилини замість тридцяти секунд. І це буде та сама відкрита відповідь, що в день 3, тільки через тиждень.',
    open: 'Останній день. Говоритимеш довше за всі попередні — півтори хвилини замість тридцяти секунд. І це буде та сама відкрита відповідь, що в день 3, тільки через тиждень.',
  },

  lifeQuestion: 'Для чого ти це робиш — і що змінилося за цей тиждень?',
  lifeQuestionNote: 'Три частини: як ти відповідав тиждень тому, що ти зробив, що скажеш тепер. Не поспішай — сьогодні можна говорити довго.',

  targets: [
    {
      id: 'aweekagoi', en: 'A week ago I would say…', uk: 'Тиждень тому я сказав би…',
      note: 'Would say — те, що сказав би тоді. Рамка всієї розповіді, після неї минулий час.',
      example: 'A week ago I would say I do it only for the money.',
      match: [/\ba\s+week\s+ago\s+i\s+would\b/i],
    },
    {
      id: 'thesmallthings', en: 'the small things', uk: 'дрібниці',
      note: 'Із the, бо йдеться про конкретні дрібниці твоєї роботи, а не про дрібниці взагалі.',
      example: 'Nobody checks the small things, and that is the point.',
      match: [/\bthe\s+small\s+things\b/i],
    },
    {
      id: 'idoitbecause', en: 'I do it because…', uk: 'Я роблю це, тому що…',
      note: 'Головне речення дня. Після because — ціле речення, а не одне слово.',
      example: 'I do it because I want to be the same person at work and at home.',
      match: [/\bi\s+do\s+it\s+because\b/i],
    },
  ],

  sampleAnswer: {
    text: 'A week ago I would say I do it only for the money, and that was half true. This week I said out loud that part of my job is mine and part is not. I finished one report properly when nobody was going to read it. Nobody checks the small things, and that is exactly why they show who I am. I do it because I want to be the same person at work and at home.',
    level: 'A2–B1',
    note: 'Як було → що ти зробив → для чого тепер. Три частини, і жодна не обіцяє, що робота стала улюбленою.',
  },

  voicePrompt: {
    christian: 'Говори довго. Це остання відповідь маршруту, і ніхто тебе не перерве.',
    open: 'Говори довго. Це остання відповідь маршруту, і ніхто тебе не перерве.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Речення побудоване як дзеркало: у малому й у великому людина та сама. Скажи Богові про одне найменше, у чому хочеш бути вірним цього тижня.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Те, як ти робиш непомітне, ніхто не перевірить — і саме тому воно найточніше показує, ким ти є. Зауваж, чи тобі це подобається.',
    },
  },

  step: {
    christian: 'Маршрут закінчено. Зроби сьогодні одну найменшу річ як слід — і хай про це не знає ніхто.',
    open: 'Маршрут закінчено. Зроби сьогодні одну найменшу річ як слід — і хай про це не знає ніхто.',
  },

  encouragement: [
    'Тиждень тому цієї розмови не було.',
    'Ти сказав це англійською — і сказав про себе правду.',
  ],

  // Демо для mock-режиму: довша відповідь із помилками, типовими для
  // монологу — минулий час, артиклі, третя особа.
  demoTranscript: 'A week ago I would say I do it only for money, and this was half true. This week I say out loud that part of my job is mine and part is not. I finish one report properly when nobody was going to read it. Nobody check the small things, and this is exactly why they show who I am. I do it because I want be same person at work and at home.',
};
