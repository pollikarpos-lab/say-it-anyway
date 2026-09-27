// Маршрут «Те, що я роблю», день 5 — «Від душі». Майбутній час і одна
// конкретна дія.
//
// Колосян 3:23 написано людям, які здебільшого не обирали своєї роботи.
// Тому день не про улюблену справу, а про те, ким ти є всередині тієї,
// яку маєш: одна річ цього тижня, зроблена як слід.

export const LESSON_WORK5 = {
  route: 'work-7',
  day: 5,
  kind: 'open',
  passageId: 'col3.23-24',
  title: 'Від душі',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Учора було про минуле, сьогодні про найближчий тиждень. Одна річ, яку ти зробиш як слід — не тому, що хтось перевірить.',
    open: 'Учора було про минуле, сьогодні про найближчий тиждень. Одна річ, яку ти зробиш як слід — не тому, що хтось перевірить.',
  },

  lifeQuestion: 'Що цього тижня ти зробиш як слід — навіть якщо ніхто не помітить?',
  lifeQuestionNote: 'Найчастіше це те, що можна зробити абияк і ніхто не дізнається. Саме тому воно й показує, ким ти є всередині роботи.',

  targets: [
    {
      id: 'iwilldoit', en: 'I will do it properly.', uk: 'Я зроблю це як слід.',
      note: 'Properly — «як належить». Стоїть після дієслова з додатком: do it properly, finish it properly.',
      example: 'Nobody will check, but I will do it properly.',
      match: [/\b(do|finish|write|make)\s+it\s+properly\b/i],
    },
    {
      id: 'evenifnobody', en: 'even if nobody notices', uk: 'навіть якщо ніхто не помітить',
      note: 'Even if — «навіть якщо». Nobody третьою особою: nobody notices, не «nobody notice».',
      example: 'I want to finish it well, even if nobody notices.',
      match: [/\beven\s+if\s+nobody\b/i],
    },
    {
      id: 'notfor', en: 'not for the money', uk: 'не заради грошей',
      note: 'Not for — «не заради». Перед money артикль the, бо йдеться про конкретні гроші за цю роботу.',
      example: 'I am doing this one not for the money.',
      match: [/\bnot\s+for\s+the\s+(money|boss|praise)\b/i],
    },
  ],

  sampleAnswer: {
    text: 'This week I will finish the report properly, not for the money and not because my boss will read it. I will do it properly even if nobody notices. It is a small thing, but I will know.',
    level: 'A2–B1',
    note: 'Що саме → заради чого не → і хто про це знатиме. Три речення, одна дія.',
  },

  voicePrompt: {
    christian: 'Почни з «This week I will…». Одна річ, не список.',
    open: 'Почни з «This week I will…». Одна річ, не список.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Павло писав це людям, які не обирали своєї роботи. Скажи про свою — ту, яка є, а не ту, яку хотів би мати.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Той, хто дивиться, не є тим, заради кого робиш. Подумай хвилину, скільки твоїх рішень на роботі приймає уявний глядач.',
    },
  },

  step: {
    christian: 'Сьогодні зроби саме ту річ — і не розповідай про неї нікому.',
    open: 'Сьогодні зроби саме ту річ — і не розповідай про неї нікому.',
  },

  encouragement: [
    'Ти щойно сказав уголос те, що збираєшся зробити. Тепер це існує не тільки в голові.',
    'Завтра — не про себе.',
  ],

  // Демо для mock-режиму: порядок слів, nobody без -s, пропущений артикль.
  demoTranscript: 'This week I will finish properly the report, not for money and not because my boss will read it. I will do it good even if nobody notice. Is small thing, but I will know.',
};
