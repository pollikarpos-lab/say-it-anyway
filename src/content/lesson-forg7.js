// Маршрут «Те, що я досі ношу», день 7 — «Що я тепер із цим роблю».
// Монолог.
//
// День результату: та сама відкрита відповідь, що в день 3, через
// тиждень. Порівнюються саме ці два дні — обидва вільні, обидва про те
// саме. Текст обіцяє «півтори хвилини», тому межа стоїть поруч.
//
// Фінал цього маршруту навмисно НЕ обіцяє, що прощення сталося. Людина
// може дійти до сьомого дня й чесно сказати «я ще не можу» — і це
// нормальний, не програшний результат. Обіцяти вилікуване серце за сім
// днів означало б робити рівно те, чого застосунок не робить ніде.

export const LESSON_FORG7 = {
  route: 'forgive-7',
  day: 7,
  kind: 'monologue',
  // Текст обіцяє «півтори хвилини» — межа стоїть поруч із цією обіцянкою.
  maxRecordingMs: 90_000,
  passageId: 'psa102.10-12',
  title: 'Що я тепер із цим роблю',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Останній день. Говоритимеш довше за всі попередні — півтори хвилини замість тридцяти секунд. І це буде та сама відкрита відповідь, що в день 3, тільки через тиждень.',
    open: 'Останній день. Говоритимеш довше за всі попередні — півтори хвилини замість тридцяти секунд. І це буде та сама відкрита відповідь, що в день 3, тільки через тиждень.',
  },

  lifeQuestion: 'Що ти тепер робиш із тим, що ніс, — і що змінилося за цей тиждень?',
  lifeQuestionNote: 'Три частини: як було в понеділок, що ти зробив, де ти тепер. Якщо чесна відповідь — «я ще не можу простити», так і скажи. Це теж результат, і він правдивіший за красивий.',

  targets: [
    {
      id: 'whenistarted', en: 'When I started…', uk: 'Коли я починав…',
      note: 'Класичний початок розповіді про зміну. Після when іде просте минуле: when I started, when I was.',
      example: 'When I started this week, I could not say his name out loud.',
      match: [/\bwhen\s+i\s+started\b/i],
    },
    {
      id: 'usedto', en: 'I used to …', uk: 'Раніше я…',
      note: 'Used to + проста форма дієслова — про те, що було звичкою й минуло: I used to think, I used to avoid. Не «I used to thinking».',
      example: 'I used to tell that story to everyone who would listen.',
      match: [/\bused\s+to\s+\w+/i],
    },
    {
      id: 'stillnot', en: 'I’m not there yet.', uk: 'Я ще не дійшов.',
      note: 'Ідіома про шлях, який не завершено: not there yet. Чесніша за «I forgave him», якщо це неправда, і англійською звучить цілком природно.',
      example: 'I can say his name without getting angry. I’m not there yet, but that is something.',
      match: [/\b(i(?:'|’)?m|i\s+am)\s+not\s+there\s+yet\b/i],
    },
  ],

  sampleAnswer: {
    text: 'When I started this week, I could not say my brother’s name without getting angry. I used to tell that story to everyone who would listen, and every time I told it I felt it again. On Thursday I said out loud what happened, just once, and it was shorter than I thought. This week I stopped telling the story to other people. He still has not apologised and maybe he never will. I’m not there yet. But I am carrying less than I was on Monday.',
    level: 'A2–B1',
    note: 'Як було → що робив → що не змінилося → де ти тепер. Зверни увагу: кривдник тут так і не вибачився, і фінал усе одно є.',
  },

  voicePrompt: {
    christian: 'Говори півтори хвилини. Ніхто тебе не перерве. Якщо зіб’єшся — продовжуй, це не іспит.',
    open: 'Говори півтори хвилини. Ніхто тебе не перерве. Якщо зіб’єшся — продовжуй, це не іспит.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Псалмоспівець узяв єдиний напрямок, у якому відстань не вимірюється: схід і захід ніколи не зустрічаються. Подякуй за те, як Бог поводиться з тобою — і не вимагай від себе такої ж швидкості щодо іншого.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Послухай ще раз, що ти сказав у день 3 і що сказав сьогодні. Різниця між ними — не в тому, що ти став добрішим. У тому, що ти це назвав.',
    },
  },

  step: {
    christian: 'Ця тема закінчилася, та людина може лишитися. Поклади собі в календар один день через місяць — і тоді спитай себе те саме питання ще раз.',
    open: 'Ця тема закінчилася, та людина може лишитися. Поклади собі в календар один день через місяць — і тоді спитай себе те саме питання ще раз.',
  },

  encouragement: 'Сім днів тому ти носив це мовчки. Сьогодні ти сказав це вголос чужою мовою — і воно стало меншим.',

  demoTranscript: 'When I started this week I couldnt say my brother name without get angry. I used to told that story to everyone. On Thursday I say out loud what happened, just one time, and it was more short than I thought. This week I stop telling the story to other people. He still not apologised and maybe he never will. I am not there yet, but I carry less than on Monday.',
};
