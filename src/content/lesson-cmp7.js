// Маршрут «Хто я, коли всі попереду», день 7 — «Хто я без стрічки».
// Монолог.
//
// День результату: та сама відкрита відповідь, що в день 3, через
// тиждень. Порівнюються саме ці два дні — обидва вільні, обидва про те
// саме. Текст обіцяє «півтори хвилини», тому межа стоїть поруч.

export const LESSON_CMP7 = {
  route: 'compare-7',
  day: 7,
  kind: 'monologue',
  // Текст обіцяє «півтори хвилини» — межа стоїть поруч із цією обіцянкою.
  maxRecordingMs: 90_000,
  passageId: 'psa138.13-16',
  title: 'Хто я без стрічки',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Останній день. Говоритимеш довше за всі попередні — півтори хвилини замість тридцяти секунд. І це буде та сама відкрита відповідь, що в день 3, тільки через тиждень.',
    open: 'Останній день. Говоритимеш довше за всі попередні — півтори хвилини замість тридцяти секунд. І це буде та сама відкрита відповідь, що в день 3, тільки через тиждень.',
  },

  lifeQuestion: 'Хто ти, якщо не порівнювати — і що змінилося за цей тиждень?',
  lifeQuestionNote: 'Три частини: як було тиждень тому, що ти зробив, де ти тепер. Не поспішай — сьогодні можна говорити довго.',

  targets: [
    {
      id: 'whenistarted', en: 'When I started…', uk: 'Коли я починав…',
      note: 'Рамка всієї розповіді. Після неї минулий час: when I started, I was, I didn’t, I couldn’t.',
      example: 'When I started this week, I could not say the word «jealous» out loud.',
      match: [/\bwhen\s+i\s+started\b/i],
    },
    {
      id: 'usedtothink', en: 'I used to think…, but…', uk: 'Раніше я думав…, але…',
      note: 'Used to + початкова форма дієслова: used to think, used to check. Ніколи «used to thought».',
      example: 'I used to think everyone else had it easy, but I was only seeing the photos.',
      match: [/\bused\s+to\s+think\b/i],
    },
    {
      id: 'ownpath', en: 'my own path', uk: 'свій шлях',
      note: 'Own між присвійним і іменником: my own path, my own pace, my own work. Без own виходить просто «мій шлях», без протиставлення чужому.',
      example: 'I am slower than them, but I am on my own path.',
      match: [/\b(my|his|her|their)\s+own\s+path\b/i],
    },
  ],

  sampleAnswer: {
    text: 'When I started this week, I could not say out loud that I compare myself to other people. I said it on the first day and nothing bad happened. I used to think that everyone else had an easy life, but this week I asked my friend how long his work took him, and he said three years of nothing. I am still slower than him. But I am on my own path, and most days that is enough.',
    level: 'A2–B1',
    note: 'Як було → що ти зробив → де ти тепер. Три частини, і жодна не обіцяє, що ти перестав порівнювати.',
  },

  voicePrompt: {
    christian: 'Говори довго. Це остання відповідь маршруту, і ніхто тебе не перерве.',
    open: 'Говори довго. Це остання відповідь маршруту, і ніхто тебе не перерве.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'У псалмі сказано «Ти виткав мене» — про роботу, яку роблять довго й уважно. Подякуй за одну річ у собі, яку ти не вибирав і не заробляв.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Псалом відповідає на питання «хто я» без жодного порівняння з кимось. Спробуй і ти — одне речення про себе, у якому немає нікого іншого.',
    },
  },

  step: {
    christian: 'Маршрут закінчено. Зроби одну річ зі свого діла — найменшу, але сьогодні.',
    open: 'Маршрут закінчено. Зроби одну річ зі свого діла — найменшу, але сьогодні.',
  },

  encouragement: [
    'Тиждень тому цієї розмови не було.',
    'Ти сказав це англійською — і сказав про себе правду.',
  ],

  // Демо для mock-режиму: довша відповідь із помилками, типовими для
  // монологу — минулий час, третя особа, артиклі.
  demoTranscript: 'When I started this week I didn’t want to say that I compare me to other people. I used to thought that everybody have easy life except me. This week I ask my friend how long his work take him, and he tell me three years of nothing. I am still slower than him, but I am on my own path.',
};
