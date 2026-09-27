// Маршрут «Те, що я роблю», день 4 — «День, коли вийшло». Минулий час.
//
// Уривок про Бецалела — єдине місце, де людину названо на ім'я саме за
// ремесло. Тому й запитання не про досягнення, а про момент, коли робота
// вперше вийшла: такий момент пам'ятає кожен, хто щось робить руками
// або головою.

export const LESSON_WORK4 = {
  route: 'work-7',
  day: 4,
  kind: 'open',
  passageId: 'exo35.30-35',
  title: 'День, коли вийшло',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Сьогодні про минуле — один конкретний день, коли в тебе вперше щось вийшло. Мовна складність дня теж у цьому: доведеться говорити в минулому часі.',
    open: 'Сьогодні про минуле — один конкретний день, коли в тебе вперше щось вийшло. Мовна складність дня теж у цьому: доведеться говорити в минулому часі.',
  },

  lifeQuestion: 'Коли в тебе вперше щось вийшло — і як ти це зрозумів?',
  lifeQuestionNote: 'Не обов’язково на роботі й не обов’язково велике. Перший рядок коду, перший хліб, перша розмова, після якої людині полегшало.',

  targets: [
    {
      id: 'thefirsttime', en: 'The first time I…', uk: 'Уперше, коли я…',
      note: 'Перед first завжди the. Після цієї рамки — минулий час: the first time I made, the first time I fixed.',
      example: 'The first time I fixed an engine, I was nineteen.',
      match: [/\bthe\s+first\s+time\s+i\b/i],
    },
    {
      id: 'itworked', en: 'It worked.', uk: 'Вийшло.',
      note: 'Найкоротший спосіб сказати «спрацювало». Минулий час, без додатка.',
      example: 'I pressed the button and it worked.',
      match: [/\bit\s+worked\b/i],
    },
    {
      id: 'ididitmyself', en: 'I did it myself.', uk: 'Я зробив це сам.',
      note: 'Myself у кінці підсилює: зробив саме я, без чужої допомоги. Did — минулий час від do.',
      example: 'Nobody helped me that day. I did it myself.',
      match: [/\bdid\s+it\s+myself\b/i],
    },
  ],

  sampleAnswer: {
    text: 'The first time I fixed an engine, I was nineteen and my hands were black for two days. Nobody helped me, I did it myself. I turned the key and it worked, and I stood there for a minute without saying anything.',
    level: 'A2–B1',
    note: 'Коли → що саме → і що ти відчув у ту секунду. Минулий час у кожному реченні.',
  },

  voicePrompt: {
    christian: 'Говори в минулому часі — це було тоді. Якщо форма дієслова загубиться, не зупиняйся: саме це ми потім і розберемо.',
    open: 'Говори в минулому часі — це було тоді. Якщо форма дієслова загубиться, не зупиняйся: саме це ми потім і розберемо.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Бецалела названо на ім’я за ремесло, і перелік його вмінь докладний, аж до кольорів ниток. Подякуй за одне конкретне вміння, яке маєш, — назви його точно.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Те вміння в тебе вже було, коли вперше вийшло, — просто ти про нього не знав. Подумай, що ще може бути в цьому стані зараз.',
    },
  },

  step: {
    christian: 'Сьогодні навчи когось одній дрібниці зі свого ремесла. П’яти хвилин досить.',
    open: 'Сьогодні навчи когось одній дрібниці зі свого ремесла. П’яти хвилин досить.',
  },

  encouragement: [
    'Розповісти про минуле іншою мовою важче, ніж про теперішнє. Ти це зробив.',
    'Завтра — про те, що залежить від тебе.',
  ],

  // Демо для mock-режиму: теперішній час у розповіді про минуле,
  // пропущений артикль, порядок слів.
  demoTranscript: 'First time I fix an engine, I was nineteen and my hands was black two days. Nobody help me, I do it myself. I turn the key and it work, and I stand there one minute without say anything.',
};
