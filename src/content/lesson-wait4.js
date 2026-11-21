// Маршрут «Чекати й не знати», день 4 — «Коли про тебе забули». Минулий час.

export const LESSON_WAIT4 = {
  route: 'wait-7',
  day: 4,
  kind: 'open',
  passageId: 'gen40.23',
  title: 'Коли про тебе забули',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Йосип допоміг чашникові й попросив тільки одного: згадати про нього. А той забув. Сьогодні розкажи в минулому часі про той раз, коли ти довго чекав і, можливо, про тебе теж забули.',
    open: 'У цій історії людина допомогла іншій і попросила тільки згадати про неї. А та забула. Сьогодні розкажи в минулому часі про той раз, коли ти довго чекав і, можливо, про тебе теж забули.',
  },

  lifeQuestion: 'Згадай, як ти колись довго чекав на щось. Як це було — і чим закінчилося або не закінчилося?',
  lifeQuestionNote: 'Говори про те, що вже минуло. Історія не мусить мати доброго кінця.',

  targets: [
    {
      id: 'ihadtowait', en: 'I had to wait…', uk: 'Мені довелося чекати…',
      note: 'Had to — «довелося», минулий час від have to. Не «I must wait» — must у минулому не вживають.',
      example: 'I had to wait three months for an answer.',
      match: [/\bi\s+had\s+to\s+wait\b/i],
    },
    {
      id: 'nobodytoldme', en: 'Nobody told me…', uk: 'Ніхто мені не сказав…',
      note: 'Nobody уже містить заперечення, тому друге не потрібне: nobody told me anything, а не nobody didn’t tell me nothing.',
      example: 'Nobody told me what was happening with my case.',
      match: [/\bnobody\s+told\s+me\b/i, /\bno\s+one\s+told\s+me\b/i],
    },
    {
      id: 'intheend', en: 'In the end,…', uk: 'Зрештою…',
      note: 'In the end — «зрештою, кінець кінцем». Не плутай з at the end — так кажуть про кінець чогось конкретного: at the end of the month.',
      example: 'In the end, I just went to the office myself.',
      match: [/\bin\s+the\s+end\b/i],
    },
  ],

  sampleAnswer: {
    text: 'Two years ago I had to wait four months for my driver’s license. I called the office many times, but nobody told me anything. In the end, I went there in person and stood in line all day.',
    level: 'A2–B1',
    note: 'Що й скільки ти чекав → як тебе «забули» → чим це закінчилося. Кінець може бути і без розв’язки.',
  },

  voicePrompt: {
    christian: 'Розкажи це англійською, як розповідав би другові. Не треба шукати в цій історії мораль, головне, щоб вона була твоя.',
    open: 'Розкажи це англійською, як розповідав би другові. Не треба шукати в цій історії мораль, головне, щоб вона була твоя.',
  },

  practice: {
    christian: { title: 'Коротка молитва', body: 'Господи, Ти бачив той час, коли я чекав і ніхто про мене не згадав. Я розповідаю Тобі про нього таким, яким він був.' },
    open: { title: 'Хвилина для себе', body: 'Згадай себе в ті дні, коли ти чекав. Що б ти сказав собі тодішньому, якби міг?' },
  },

  step: {
    christian: 'Подумай, чи чекає хтось зараз на твою відповідь або дзвінок. Якщо так — напиши цій людині сьогодні.',
    open: 'Подумай, чи чекає хтось зараз на твою відповідь або дзвінок. Якщо так — напиши цій людині сьогодні.',
  },

  encouragement: [
    'Розповісти про минуле англійською — це вже інший рівень. Ти щойно це зробив.',
    'Подвійне заперечення — одна з найчастіших помилок україномовних. Тепер ти знаєш, як його уникнути.',
  ],

  // Типова відповідь рівня A2 з помилками, які роблять україномовні.
  demoTranscript: 'Two years ago I must wait four months for driver license. I called many times but nobody didn’t tell me nothing. In the end I go there myself.',
};
