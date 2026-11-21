// Маршрут «Чекати й не знати», день 6 — «Бути поруч, коли слів немає».
//
// Найделікатніший день усієї теми: адресат — людина, яка теж чекає, і
// нерідко чекає новин із фронту. Тому жодна з трьох конструкцій не
// обіцяє, що все буде добре, і зразкова відповідь теж не обіцяє.
// Уривок (друзі Йова, які сім днів мовчали) узятий саме тому, що він
// про присутність, а не про правильні слова.

export const LESSON_WAIT6 = {
  route: 'wait-7',
  day: 6,
  kind: 'open',
  passageId: 'job2.13',
  title: 'Бути поруч, коли слів немає',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Друзі Йова сім днів просто сиділи поруч із ним і мовчали, бо бачили, як йому боляче. Сьогодні ти вперше звернешся англійською до людини, яка теж чекає, і скажеш, що ти поруч.',
    open: 'У цій давній історії друзі сім днів просто сиділи поруч і мовчали, бо бачили, як людині боляче. Сьогодні ти вперше звернешся англійською до людини, яка теж чекає, і скажеш, що ти поруч.',
  },

  lifeQuestion: 'Хто поруч із тобою теж чекає й не знає — і що ти можеш йому сказати?',
  lifeQuestionNote: 'Не треба порад і не треба обіцяти, що все буде добре. Іноді достатньо сказати, що ти поруч. Говори так, ніби ця людина стоїть перед тобою.',

  targets: [
    {
      id: 'howareyouholdingup', en: 'How are you holding up?', uk: 'Як ти тримаєшся?',
      note: 'Так питають людину, якій зараз важко. Це м’якше й уважніше, ніж звичайне «How are you?». Не пропускай are.',
      example: 'Hi, Oksana. How are you holding up?',
      match: [/\bhow\s+are\s+you\s+holding\s+up\b/i],
    },
    {
      id: 'imhereifyouneed', en: 'I’m here if you need…', uk: 'Я поруч, якщо тобі потрібно…',
      note: 'I’m here — «я поруч», навіть якщо фізично ти далеко. Після need — to + дієслово або іменник: if you need to talk, if you need anything.',
      example: 'I’m here if you need to talk.',
      match: [/\bi(?:'|’)?m\s+here\s+if\s+you\s+need\b/i, /\bi\s+am\s+here\s+if\s+you\s+need\b/i],
    },
    {
      id: 'letmeknowif', en: 'Let me know if…', uk: 'Дай знати, якщо…',
      note: 'Після let me — дієслово без to: let me know, а не let me to know. Після if — теперішній час.',
      example: 'Let me know if I can help with anything.',
      match: [/\blet\s+me\s+know\s+if\b/i],
    },
  ],

  sampleAnswer: {
    text: 'Oksana, how are you holding up? I know you’re still waiting for news about your brother. I’m here if you need to talk, even late at night. Let me know if I can bring you dinner this week.',
    level: 'A2–B1',
    note: 'Звертання → що ти знаєш про її ситуацію → що ти поруч → конкретна допомога. Без порад і без «все буде добре».',
  },

  voicePrompt: {
    christian: 'Скажи це вголос англійською так, ніби ця людина поруч. Тут не потрібні правильні слова — потрібні щирі.',
    open: 'Скажи це вголос англійською так, ніби ця людина поруч. Тут не потрібні правильні слова — потрібні щирі.',
  },

  practice: {
    christian: { title: 'Коротка молитва', body: 'Господи, покажи мені, кому сьогодні потрібно, щоб я був поруч. Допоможи мені бути поруч і не поспішати з порадами.' },
    open: { title: 'Хвилина для себе', body: 'Згадай, як хтось просто був поруч із тобою у важкий час. Що тоді допомогло більше — слова чи присутність?' },
  },

  step: {
    christian: 'Сьогодні напиши одній людині, яка теж чекає: «Я думаю про тебе». Без порад.',
    open: 'Сьогодні напиши одній людині, яка теж чекає: «Я думаю про тебе». Без порад.',
  },

  encouragement: [
    'Ти щойно звернувся англійською до людини, якій важко. Це одна з найважливіших розмов, які бувають.',
    'Бути поруч уміє не кожен, навіть рідною мовою. Ти це тренуєш.',
  ],

  // Типова відповідь рівня A2 з помилками, які роблять україномовні.
  demoTranscript: 'Oksana, how you holding up? I know you still wait news about your brother. I here if you need talk. Let me know if I can to bring you dinner.',
};
