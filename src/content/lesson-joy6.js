// Маршрут «Помітити, що вже є», день 6 — «Скажи, що ти від нього
// отримав».
//
// Адресат змінюється: не Бог і не ти сам, а конкретна людина. Яків каже,
// що добре походить згори, — і це не применшує того, через кого воно
// прийшло. Сьогодні людині говорять не «дякую» загалом, а конкретно що
// саме від неї лишилося.

export const LESSON_JOY6 = {
  route: 'joy-7',
  day: 6,
  kind: 'open',
  passageId: 'jas1.17',
  title: 'Що ти від нього отримав',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'П’ять днів ти говорив про себе. Сьогодні — до когось іншого: скажеш людині, що саме від неї в тебе лишилося. Не «дякую за все», а одна конкретна річ.',
    open: 'П’ять днів ти говорив про себе. Сьогодні — до когось іншого: скажеш людині, що саме від неї в тебе лишилося. Не «дякую за все», а одна конкретна річ.',
  },

  lifeQuestion: 'Що в тобі з’явилося завдяки одній конкретній людині?',
  lifeQuestionNote: 'Звичка, слово, книжка, спосіб щось робити. Найчастіше та людина навіть не здогадується, що це від неї.',

  targets: [
    {
      id: 'yougaveme', en: 'You gave me…', uk: 'Ти дав мені…',
      note: 'Give бере два додатки поспіль, без прийменника: gave me a book. «Gave to me a book» так не кажуть.',
      example: 'You gave me a book when I was seventeen.',
      match: [/\b(you|he|she)\s+gave\s+me\b/i],
    },
    {
      id: 'youprobably', en: "You probably don't remember it.", uk: 'Ти, мабуть, цього не пам’ятаєш.',
      note: 'Probably ставлять між підметом і дієсловом: you probably don’t. Не на початку речення.',
      example: "It was one sentence. You probably don't remember it.",
      match: [/\byou\s+probably\s+(don(?:'|’)?t|do\s+not)\b/i],
    },
    {
      id: 'istillhave', en: 'I still have it.', uk: 'Воно досі в мене.',
      note: 'Still стоїть перед дієсловом: I still have, I still remember. Після have — ні.',
      example: 'That was nine years ago. I still have it.',
      match: [/\bi\s+still\s+(have|remember|use|keep)\b/i],
    },
  ],

  sampleAnswer: {
    text: 'I want to tell you about one thing. You gave me a book when I was seventeen and said nothing about it. You probably don’t remember it, but I still have it, and I read it again last winter.',
    level: 'A2–B1',
    note: 'Намір → що саме дала людина → і що з цим стало. Жодного слова про те, який ти вдячний, — тільки факти.',
  },

  voicePrompt: {
    christian: 'Скажи це так, ніби ця людина стоїть перед тобою. Звертайся до неї, не до себе.',
    open: 'Скажи це так, ніби ця людина стоїть перед тобою. Звертайся до неї, не до себе.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Яків каже, що всяке добре походить згори. Подякуй за те, що воно прийшло саме через цю людину — і назви її.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Та людина, найімовірніше, не знає про це нічого. Подумай, скільки разів так само було з тобою — і ти теж не знав.',
    },
  },

  step: {
    christian: 'Сьогодні скажи це насправді — повідомленням або вголос. Одне речення з того, що ти щойно проговорив.',
    open: 'Сьогодні скажи це насправді — повідомленням або вголос. Одне речення з того, що ти щойно проговорив.',
  },

  // День 6 — єдиний день, коли людина говорить не в застосунок, а живій
  // людині. Це найсміливіший крок усього маршруту, і досі ми лишали її
  // з ним наодинці. Тут три речі, яких бракувало: кому сказати, яку саме
  // фразу, і що відповісти, якщо не зрозуміють.
  //
  // Наступного разу застосунок спитає, чи вдалося. Без оцінки: «не
  // наважився» — теж відповідь, і за неї нікого не сварять.
  realTalk: {
    who: [
      'тому, хто колись тобі допоміг',
      'учителеві або наставникові',
      'батькам, яким ти давно цього не казав',
    ],
    line: "You probably don't remember it.",
    lineUk: 'Ти, мабуть, цього не пам\'ятаєш.',
    rescue: 'Can you say that again, please?',
    rescueUk: 'Можеш повторити, будь ласка?',
  },

  encouragement: [
    'Сьогодні ти говорив не про себе, а до когось. Це інша англійська.',
    'Завтра останній день.',
  ],

  // Демо для mock-режиму: want say you, give замість gave, still після
  // дієслова, пропущений артикль.
  demoTranscript: 'I want say you about one thing. You give me a book when I was seventeen. You probably don’t remember it, but I have it still, and I read it again last winter.',
};
