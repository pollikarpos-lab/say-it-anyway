// Маршрут «Хто я, коли всі попереду», день 5 — «Зроби своє».
// Майбутній час і одна конкретна дія.
//
// Відповідь Ісуса Петрові («що до того тобі? Ти йди за Мною») — це
// відмова відповідати на питання про чужу долю й повернення до власної.
// День влаштований так само: не «перестань порівнювати», а «назви одну
// свою справу й познач час».

export const LESSON_CMP5 = {
  route: 'compare-7',
  day: 5,
  kind: 'open',
  passageId: 'jhn21.21-22',
  title: 'Зроби своє',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Учора було про минуле, сьогодні про найближчий тиждень. Одна конкретна річ, яку ти зробиш — своя, а не така, щоб когось наздогнати.',
    open: 'Учора було про минуле, сьогодні про найближчий тиждень. Одна конкретна річ, яку ти зробиш — своя, а не така, щоб когось наздогнати.',
  },

  lifeQuestion: 'Що ти зробиш цього тижня — своє, а не щоб когось наздогнати?',
  lifeQuestionNote: 'Перевірка проста: якби ту людину прибрати зі світу, ти б усе одно це робив? Якщо ні — це не твоя справа, а перегони.',

  targets: [
    {
      id: 'focuson', en: 'I will focus on…', uk: 'Я зосереджуся на…',
      note: 'Focus завжди з on: focus on my work, focus on one thing. Без on речення розсипається.',
      example: 'This week I will focus on my own project.',
      match: [/\bfocus\s+on\b/i],
    },
    {
      id: 'insteadof', en: 'Instead of …, I will…', uk: 'Замість того, щоб…, я…',
      note: 'Після instead of іде дієслово з -ing: instead of checking, instead of comparing. Не «instead of to check».',
      example: 'Instead of checking his page, I will write one page of my own.',
      match: [/\binstead\s+of\s+\w+ing\b/i],
    },
    {
      id: 'ownpace', en: 'at my own pace', uk: 'у своєму темпі',
      note: 'Сталий вислів саме з at: at my own pace. Не «in my pace», не «on my pace».',
      example: 'I am slower than them, but I am going at my own pace.',
      match: [/\bat\s+(my|his|her|their)\s+own\s+pace\b/i],
    },
  ],

  sampleAnswer: {
    text: 'Instead of checking his page every morning, I will finish the first part of my course this week. I will focus on one thing only. It is slow, but I am going at my own pace.',
    level: 'A2–B1',
    note: 'Замість чого → що саме → і чесне визнання, що це повільно. Без обіцянок стати іншою людиною.',
  },

  voicePrompt: {
    christian: 'Почни з «Instead of…» або з «This week I will…». Одна справа, не список.',
    open: 'Почни з «Instead of…» або з «This week I will…». Одна справа, не список.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Петро спитав про чужу долю й не отримав відповіді. Спробуй сьогодні не питати про чужу — а сказати вголос, що ти зробиш зі своєю.',
    },
    open: {
      title: 'Хвилина для себе',
      body: '«Що до того тобі?» звучить різко, але звільняє: чужий шлях просто не твоя справа. Подумай, скільки сил ти витрачаєш на чужу дорогу.',
    },
  },

  step: {
    christian: 'Сьогодні познач у календарі час на ту саму справу. Не «колись цього тижня», а день і годину.',
    open: 'Сьогодні познач у календарі час на ту саму справу. Не «колись цього тижня», а день і годину.',
  },

  encouragement: [
    'Ти щойно сказав уголос те, що збираєшся зробити. Тепер це існує не тільки в голові.',
    'Завтра — не про себе.',
  ],

  // Демо для mock-режиму: типові помилки — instead of to check, focus без on,
  // want go без to, «in my own pace».
  demoTranscript: 'Instead of to check his page every morning, I will focus my own course. I want go in my own pace, but is difficult because everybody around me is faster.',
};
