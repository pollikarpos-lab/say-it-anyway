// Маршрут «Те, що я досі ношу», день 6 — «Сказати це вголос».
// Адресат — не ти.
//
// ОБЕРЕЖНО, і це головне рішення цього дня. У решті маршрутів шостий
// день штовхає людину до розмови з іншим. Тут такий поштовх був би
// безвідповідальним: ми не знаємо, хто саме та людина і чи безпечно до
// неї йти. Тому день 6 тренує САМІ СЛОВА, а рішення, чи вимовляти їх
// комусь, лишається за людиною й сказане прямо.

export const LESSON_FORG6 = {
  route: 'forgive-7',
  day: 6,
  kind: 'open',
  passageId: 'col3.13',
  title: 'Сказати це вголос',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Сьогодні ти скажеш те, що сказав би тій людині. Вголос — але їй. Чи вимовиш це колись при ній, вирішуєш тільки ти, і ніхто тебе до цього не підштовхує.',
    open: 'Сьогодні ти скажеш те, що сказав би тій людині. Вголос — але їй. Чи вимовиш це колись при ній, вирішуєш тільки ти, і ніхто тебе до цього не підштовхує.',
  },

  lifeQuestion: 'Якби вона стояла перед тобою й слухала — що б ти сказав?',
  lifeQuestionNote: 'Говори до неї, не про неї: «ти», а не «він». І не пиши промову — скажи те, що сказалося б насправді, з паузами й невпевнено.',

  targets: [
    {
      id: 'whenyou', en: 'When you did that, I felt …', uk: 'Коли ти це зробив, я відчув…',
      note: 'Класична формула розмови без звинувачення: подія, а потім твоє почуття. Після felt іде прикметник: I felt small, I felt stupid. Не «I felt myself small».',
      example: 'When you said that in front of everyone, I felt small.',
      match: [/\bwhen\s+you\s+\w+[^.!?]{0,40}\bi\s+felt\b/i],
    },
    {
      id: 'iforgiveyou', en: 'I forgive you.', uk: 'Я тебе прощаю.',
      note: 'Три слова, теперішній час. Не «I will forgive you» — майбутнє перетворює рішення на обіцянку, яку легко не виконати.',
      example: 'I don’t know if we will be close again, but I forgive you.',
      match: [/\bi\s+forgive\s+you\b/i],
    },
    {
      id: 'imstill', en: 'I’m still working on it.', uk: 'Я ще над цим працюю.',
      note: 'Найчесніша фраза цього дня. «Work on something» — працювати над чимось. Якщо «I forgive you» зараз неправда, ця фраза — правда.',
      example: 'I want to forgive you. I’m still working on it.',
      match: [/\b(i(?:'|’)?m|i\s+am)\s+still\s+working\s+on\s+it\b/i],
    },
  ],

  sampleAnswer: {
    text: 'When you said that in front of the family, I felt small, and I didn’t know what to say. I don’t need you to explain it now. I want to forgive you. I’m still working on it.',
    level: 'A2–B1',
    note: 'Подія → почуття → чого ти НЕ вимагаєш → де ти зараз. Останнє речення чесніше за «я тебе прощаю», якщо це ще не так.',
  },

  voicePrompt: {
    christian: 'Скажи це вголос англійською, звертаючись до неї на «ти». Нікому надсилати не треба.',
    open: 'Скажи це вголос англійською, звертаючись до неї на «ти». Нікому надсилати не треба.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Павло пише про «оскарження» — слово з суду, тобто претензію, яка може бути цілком обґрунтованою. Скажи Богові, що твоя претензія справедлива, і що ти все одно хочеш її покласти.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Ти щойно сказав це вголос, і світ не завалився. Зауваж це — саме цього боїшся найбільше.',
    },
  },

  step: {
    christian: 'Нічого не надсилай сьогодні. Якщо захочеш — зробиш це завтра, на свіжу голову, і це буде рішення, а не порив.',
    open: 'Нічого не надсилай сьогодні. Якщо захочеш — зробиш це завтра, на свіжу голову, і це буде рішення, а не порив.',
  },

  encouragement: 'Ти сказав це вголос. Більшість не доходить і до цього.',

  demoTranscript: 'When you say that in front of all family, I felt myself small and I didnt knew what to say. I dont need that you explain now. I want forgive you. I am still work on it.',
};
