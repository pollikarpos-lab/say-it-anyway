// Маршрут «Втома», день 3 — «Що виснажує тебе зараз». Відкрита відповідь.
//
// Опорний день маршруту: саме цю відповідь людина порівнюватиме із
// собою на сьомий день. Тому питання тут про теперішнє, а не про минуле.

export const LESSON_TIRED3 = {
  route: 'tired-7',
  day: 3,
  kind: 'open',
  passageId: 'psa6.7',
  title: 'Що виснажує тебе зараз',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Давид не ховав утоми ні від себе, ні від Бога: «Змучився я…». Сьогодні ти вперше скажеш своїми словами, як ти насправді зараз. Через тиждень ми повернемося до цієї відповіді й порівняємо.',
    open: 'Цей давній текст не про героїзм, а про чесність: «Змучився я…». Сьогодні ти вперше скажеш своїми словами, як ти насправді зараз. Через тиждень ти повернешся до цієї відповіді й порівняєш.',
  },

  lifeQuestion: 'Що тебе зараз виснажує найбільше — і як ти це помічаєш у своєму дні?',
  lifeQuestionNote: 'Це опорна відповідь: на сьомий день ти відповіси на це саме питання ще раз. Говори про теперішнє, тобто про те, що відбувається саме цими днями.',

  targets: [
    {
      id: 'thesedaysi', en: 'These days, I…', uk: 'Останнім часом я…',
      note: 'These days — «цими днями, останнім часом». Після нього звичайний теперішній час: I work, I sleep.',
      example: 'These days, I work two jobs.',
      match: [/\bthese\s+days,?\s+i\b/i],
    },
    {
      id: 'thehardestpartis', en: 'The hardest part is…', uk: 'Найважче — це…',
      note: 'Hardest — найвищий ступінь від hard. З артиклем the: the hardest part.',
      example: 'The hardest part is waking up at five.',
      match: [/\bthe\s+hardest\s+part\s+is\b/i],
    },
    {
      id: 'icantrememberthelasttime', en: 'I can’t remember the last time I…', uk: 'Я вже не пам’ятаю, коли востаннє…',
      note: 'Після the last time I дієслово в минулому: the last time I slept, а не the last time I sleep.',
      example: 'I can’t remember the last time I slept well.',
      match: [/\bi\s+can(?:'|’)?t\s+remember\s+the\s+last\s+time\s+i\b/i, /\bi\s+cannot\s+remember\s+the\s+last\s+time\s+i\b/i],
    },
  ],

  sampleAnswer: {
    text: 'These days, I work six days a week. The hardest part is the night shifts — I come home when everyone is asleep. I can’t remember the last time I slept until nine.',
    level: 'A2–B1',
    note: 'Що зараз відбувається → що найважче → чого бракує. Три речення.',
  },

  voicePrompt: {
    christian: 'Скажи це вголос англійською. Не треба звучати сильнішим, ніж ти є: головне, щоб це було правдою.',
    open: 'Скажи це вголос англійською. Не треба звучати сильнішим, ніж ти є: головне, щоб це було правдою.',
  },

  practice: {
    christian: { title: 'Коротка молитва', body: 'Господи, ось я разом зі своєю втомою. Мені не треба вдавати, що я тримаюся. Почуй мене таким, як є.' },
    open: { title: 'Хвилина для себе', body: 'Спитай себе: де в тілі ти зараз найбільше відчуваєш утому — у плечах, у спині, в очах? Просто спрямуй туди увагу на кілька подихів.' },
  },

  step: {
    christian: 'Сьогодні ляж спати на пів години раніше, ніж зазвичай, навіть якщо щось лишиться незробленим.',
    open: 'Сьогодні ляж спати на пів години раніше, ніж зазвичай, навіть якщо щось лишиться незробленим.',
  },

  encouragement: [
    'Ти щойно описав англійською свій справжній стан. Це складніше, ніж розповісти про погоду.',
    'Ця відповідь збережеться: через тиждень буде з чим порівняти.',
  ],

  // Типова відповідь рівня A2 з помилками, які роблять україномовні.
  demoTranscript: 'These days I work in two job. The hardest part is that my body don’t rest. I can’t remember the last time I sleeped eight hours.',
};
