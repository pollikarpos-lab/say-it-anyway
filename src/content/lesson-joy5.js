// Маршрут «Помітити, що вже є», день 5 — «Повернутися й сказати».
// Майбутній час і одна конкретна дія.
//
// З десятьох зцілених повернувся один. Решта не зробили нічого поганого —
// вони просто пішли далі. Різниця не у вдячності в душі, а в тому, що
// один розвернувся. Цей день просить зробити те саме: не відчути, а піти.

export const LESSON_JOY5 = {
  route: 'joy-7',
  day: 5,
  kind: 'open',
  passageId: 'luk17.15-16',
  title: 'Повернутися й сказати',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Учора було про минуле, сьогодні про найближчий тиждень. Одна людина, якій ти скажеш «дякую» — не подумки, а насправді.',
    open: 'Учора було про минуле, сьогодні про найближчий тиждень. Одна людина, якій ти скажеш «дякую» — не подумки, а насправді.',
  },

  lifeQuestion: 'Кому ти так і не сказав «дякую» — і скажеш цього тижня?',
  lifeQuestionNote: 'Найчастіше це не той, хто зробив найбільше, а той, кому здавалося незручно про це говорити. Або той, з ким давно не бачилися.',

  targets: [
    {
      id: 'iwillthank', en: 'I will thank…', uk: 'Я подякую…',
      note: 'Thank бере людину напряму, без прийменника: thank her, thank my teacher. Не «thank to her».',
      example: 'This week I will thank my old teacher.',
      match: [/\bthank\s+(my|his|her|their|him|them|you|the)\b/i],
    },
    {
      id: 'nevertold', en: 'I never told him.', uk: 'Я так йому й не сказав.',
      note: 'Tell бере адресата напряму: told him, told her. Never стоїть перед дієсловом.',
      example: 'She changed my life and I never told her.',
      match: [/\bnever\s+told\s+(him|her|them|you|my|his)\b/i],
    },
    {
      id: 'beforeitstoolate', en: 'before it is too late', uk: 'поки не пізно',
      note: 'Тут потрібен підмет it: before it is too late. Без нього речення розсипається.',
      example: 'I want to say it before it is too late.',
      match: [/\bbefore\s+it(?:'|’)?s?\s+(is\s+)?too\s+late\b/i],
    },
  ],

  sampleAnswer: {
    text: 'This week I will thank my old teacher. She changed the way I read, and I never told her. I want to say it before it is too late.',
    level: 'A2–B1',
    note: 'Кому → за що саме → і чому саме тепер. Три речення, одна дія.',
  },

  voicePrompt: {
    christian: 'Почни з «This week I will thank…». Одна людина, не список.',
    open: 'Почни з «This week I will thank…». Одна людина, не список.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Дев’ятеро пішли туди, куди їм сказали, і не зробили нічого поганого. Подякуй за те, що маєш нагоду розвернутися — і назви ім’я тієї людини.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Вдячність, не сказана вголос тому, кому вона адресована, лишається невідомою. Подумай хвилину, скільки таких у тебе назбиралося.',
    },
  },

  step: {
    christian: 'Сьогодні напиши або подзвони тій людині. Не «колись» — сьогодні, одним реченням.',
    open: 'Сьогодні напиши або подзвони тій людині. Не «колись» — сьогодні, одним реченням.',
  },

  encouragement: [
    'Ти щойно сказав уголос, що збираєшся зробити. Тепер це існує не тільки в голові.',
    'Завтра — не про себе.',
  ],

  // Демо для mock-режиму: thank to, теперішній час замість минулого,
  // want без to, пропущений підмет перед too late.
  demoTranscript: 'This week I will thank to my teacher. I never told her that she change my life. I want tell her before is too late.',
};
