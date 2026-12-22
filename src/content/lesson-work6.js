// Маршрут «Те, що я роблю», день 6 — «Скажи, чого варта його робота».
//
// Адресат змінюється: конкретна людина, чию роботу ти бачиш зблизька.
// Найчастіше це той, кому ніхто ніколи цього не казав, — бо його робота
// або невидима, або вважається сама собою зрозумілою.

export const LESSON_WORK6 = {
  route: 'work-7',
  day: 6,
  kind: 'open',
  passageId: 'pro22.29',
  title: 'Чого варта його робота',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'П’ять днів ти говорив про себе. Сьогодні — до когось іншого: скажеш людині, чого варта її робота. Не «ти молодець», а що саме ти в ній бачиш.',
    open: 'П’ять днів ти говорив про себе. Сьогодні — до когось іншого: скажеш людині, чого варта її робота. Не «ти молодець», а що саме ти в ній бачиш.',
  },

  lifeQuestion: 'Чию роботу ти бачиш зблизька — і що в ній помічаєш такого, чого не бачать інші?',
  lifeQuestionNote: 'Найчастіше це людина, чия робота помітна тільки тоді, коли її не зробили: прибиральниця, бухгалтер, той, хто лагодить.',

  targets: [
    {
      id: 'ivewatched', en: 'I have watched you…', uk: 'Я бачив, як ти…',
      note: 'Have watched — про те, що тривало й триває. Після цього йде -ing: watched you work, watched you handle.',
      example: 'I have watched you handle angry people for two years.',
      match: [/\b(have|(?:'|’)ve)\s+watched\s+you\b/i],
    },
    {
      id: 'mostpeopledont', en: "Most people don't see it.", uk: 'Більшість цього не бачить.',
      note: 'Most people — множина, тому don’t, а не doesn’t. Найчастіша помилка в цій фразі.',
      example: 'You do it quietly and most people don’t see it.',
      match: [/\bmost\s+people\s+don(?:'|’)?t\b/i],
    },
    {
      id: 'youregood', en: 'You are really good at this.', uk: 'Ти справді добре це робиш.',
      note: 'Good AT, не «good in». Really підсилює й ставиться перед прикметником.',
      example: 'I am not saying it to be nice. You are really good at this.',
      match: [/\byou\s+(are|(?:'|’)re)\s+(really\s+)?good\s+at\b/i],
    },
  ],

  sampleAnswer: {
    text: 'I want to tell you something about your work. I have watched you handle angry customers for two years without once raising your voice. Most people don’t see it, because you do it quietly. You are really good at this, and I am not saying it to be nice.',
    level: 'A2–B1',
    note: 'Намір → що саме ти бачив → чому цього не помічають → і що це не ввічливість. Жодного слова про себе.',
  },

  voicePrompt: {
    christian: 'Скажи це так, ніби ця людина стоїть перед тобою. Звертайся до неї, не до себе.',
    open: 'Скажи це так, ніби ця людина стоїть перед тобою. Звертайся до неї, не до себе.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Приповість каже: вміння помітне. Подякуй за людину, чиє вміння ти помітив, — і назви її на ім’я, як названо Бецалела.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Та людина, найімовірніше, ніколи цього не чула. Подумай, чи чув таке про свою роботу ти сам.',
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
      'колезі, який працює поруч щодня',
      'тому, хто робить непомітну роботу: прибирає, возить, лагодить',
      'своєму керівникові',
    ],
    line: "Most people don't see it.",
    lineUk: 'Більшість цього не бачить.',
    rescue: 'Can you say that again, please?',
    rescueUk: 'Можеш повторити, будь ласка?',
  },

  encouragement: [
    'Сьогодні ти говорив не про себе, а до когось. Це інша англійська.',
    'Завтра останній день.',
  ],

  // Демо для mock-режиму: watch без have, most people doesn't, good in,
  // want say you.
  demoTranscript: 'I want say you something about your work. I watch you handle angry customers two years without one time raising voice. Most people doesn’t see it, because you do it quiet. You are really good in this, and I am not saying it to be nice.',
};
