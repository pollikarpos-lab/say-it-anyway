// Маршрут «Те, що я досі ношу», день 5 — «Моя половина».
// Одна конкретна річ, яку людина зробить цього тижня.
//
// Уривок із Римлян 12 обрано через застереження всередині самої вимоги:
// «коли можливо, якщо це залежить від вас». День 5 в інших маршрутах —
// це дія. Тут вона мусить бути обмежена твоєю половиною, бо друга
// людина теж має волю, і обіцяти примирення ми не маємо права.

export const LESSON_FORG5 = {
  route: 'forgive-7',
  day: 5,
  kind: 'open',
  passageId: 'rom12.17-18',
  title: 'Моя половина',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Сьогодні — одна конкретна річ, яку можеш зробити ти. Не «помиритися»: це залежить від двох. А те, що залежить тільки від тебе.',
    open: 'Сьогодні — одна конкретна річ, яку можеш зробити ти. Не «помиритися»: це залежить від двох. А те, що залежить тільки від тебе.',
  },

  lifeQuestion: 'Що з цього залежить тільки від тебе — і що ти зробиш цього тижня?',
  lifeQuestionNote: 'Перевір себе одним питанням: чи можеш ти це зробити, навіть якщо друга людина не відповість і не зміниться? Якщо ні — це не твоя половина.',

  targets: [
    {
      id: 'thisweek', en: 'This week I will …', uk: 'Цього тижня я…',
      note: 'Will + проста форма дієслова: I will write, I will stop. Не «I will to write». Для конкретного наміру цього досить, Present Continuous тут не обов’язковий.',
      example: 'This week I will stop telling that story to other people.',
      match: [/\bthis\s+week\s+i\s+(?:will|am\s+going\s+to)\b/i],
    },
    {
      id: 'uptome', en: 'It’s up to me.', uk: 'Це залежить від мене.',
      note: 'Ідіома «up to me» — у моїй владі, моє рішення. Не «it depends on me»: так кажуть про обставини, а не про вибір.',
      example: 'I cannot change him, but it’s up to me what I do next.',
      match: [/\b(it(?:'|’)?s|it\s+is|this\s+is)\s+up\s+to\s+me\b/i],
    },
    {
      id: 'evenif', en: 'even if nothing changes', uk: 'навіть якщо нічого не зміниться',
      note: 'Even if — «навіть якщо». Після нього теперішній час, хоч ідеться про майбутнє: even if he does not answer, не «even if he will not answer».',
      example: 'I will do it even if nothing changes between us.',
      match: [/\beven\s+if\s+\w+/i],
    },
  ],

  sampleAnswer: {
    text: 'I cannot make him apologise. But what I do next — it’s up to me. This week I will stop telling that story to other people. I will do it even if nothing changes between us.',
    level: 'A2–B1',
    note: 'Що не в твоїй владі → що в твоїй → і чесне «навіть якщо нічого не зміниться». Остання частина найважливіша.',
  },

  voicePrompt: {
    christian: 'Скажи це вголос англійською. Назви щось маленьке й справжнє, а не велике й красиве.',
    open: 'Скажи це вголос англійською. Назви щось маленьке й справжнє, а не велике й красиве.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Павло пише «якщо це залежить від вас» — тобто визнає, що інколи не залежить. Скажи Богові, де проходить межа твоєї половини, і попроси не про зміну тієї людини.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Є частина, яку ти не контролюєш, і це не твоя провина. Назви її подумки — і відклади.',
    },
  },

  step: {
    christian: 'Зроби те, що назвав. Цього тижня, не колись.',
    open: 'Зроби те, що назвав. Цього тижня, не колись.',
  },

  encouragement: 'Ти назвав дію, яка не потребує чужої згоди. Саме такі й виходять.',

  demoTranscript: 'I cannot make him to say sorry, so this is not depend on me. But this week I will stopping tell that story to other people. I will do it even if nothing will change between us.',
};
