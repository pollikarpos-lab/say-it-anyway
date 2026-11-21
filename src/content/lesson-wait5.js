// Маршрут «Чекати й не знати», день 5 — «Почекати й спробувати знову».
//
// Уривок закінчується дією, а не результатом: голубка вилітає вдруге, і
// текст не каже, чим це скінчилося. Так само влаштований і день.

export const LESSON_WAIT5 = {
  route: 'wait-7',
  day: 5,
  kind: 'open',
  passageId: 'gen8.10',
  title: 'Почекати — і спробувати знову',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Ной не отримав відповіді з першого разу. Він почекав іще сім днів і знову випустив голубку. Сьогодні назви одну річ, яку ти зробиш цього тижня, поки чекаєш.',
    open: 'У цій історії людина не отримала відповіді з першого разу. Вона почекала ще сім днів і спробувала знову. Сьогодні назви одну річ, яку ти зробиш цього тижня, поки чекаєш.',
  },

  lifeQuestion: 'Що одне ти зробиш цього тижня, поки чекаєш, — щоб не лише чекати?',
  lifeQuestionNote: 'Це може бути новий запит, дзвінок чи лист. А може бути й щось зовсім інше, що тримає тебе в житті, поки відповіді немає.',

  targets: [
    {
      id: 'whileimwaiting', en: 'While I’m waiting,…', uk: 'Поки я чекаю…',
      note: 'While I’m waiting або while I wait — обидва правильні. Не пропускай am: не «while I waiting».',
      example: 'While I’m waiting, I’m going to take an English class.',
      match: [/\bwhile\s+i(?:'|’)?m\s+waiting\b/i, /\bwhile\s+i\s+am\s+waiting\b/i, /\bwhile\s+i\s+wait\b/i],
    },
    {
      id: 'illtryagain', en: 'I’ll try again…', uk: 'Я спробую ще раз…',
      note: 'Again стоїть у кінці або після try: I’ll try again next week. Це звичайний спосіб сказати «спробую ще раз».',
      example: 'If they don’t answer, I’ll try again on Monday.',
      match: [/\bi(?:'|’)?ll\s+try\s+again\b/i, /\bi\s+will\s+try\s+again\b/i],
    },
    {
      id: 'ifidonthear', en: 'If I don’t hear anything by…', uk: 'Якщо до … я нічого не почую…',
      note: 'Після if — теперішній час, хоча мова про майбутнє: if I don’t hear, а не if I won’t hear. By + день — «до» якогось дня.',
      example: 'If I don’t hear anything by Friday, I’ll call them.',
      match: [/\bif\s+i\s+don(?:'|’)?t\s+hear\s+(?:anything|back)\b/i, /\bif\s+i\s+do\s+not\s+hear\s+(?:anything|back)\b/i],
    },
  ],

  sampleAnswer: {
    text: 'While I’m waiting, I’m going to take an English class on Saturdays. If I don’t hear anything by Friday, I’ll call the office again. If they don’t answer, I’ll try again next week.',
    level: 'A2–B1',
    note: 'Що ти робиш, поки чекаєш → що зробиш, якщо відповіді не буде → як спробуєш знову. Без обіцянки, що це спрацює.',
  },

  voicePrompt: {
    christian: 'Скажи це вголос англійською. Нехай це буде одна річ, яку ти справді можеш зробити, а не план, який лише гарно звучить.',
    open: 'Скажи це вголос англійською. Нехай це буде одна річ, яку ти справді можеш зробити, а не план, який лише гарно звучить.',
  },

  practice: {
    christian: { title: 'Коротка молитва', body: 'Господи, я ще чекаю. Дай мені сил зробити цього тижня одну річ і не опустити руки, якщо знову нічого не буде.' },
    open: { title: 'Хвилина для себе', body: 'Уяви, що ти вже зробив цю одну річ. Як ти почуваєшся? Не через результат, а через те, що зробив крок.' },
  },

  step: {
    christian: 'Познач у календарі день, коли спробуєш знову. Можна, як Ной, через сім днів.',
    open: 'Познач у календарі день, коли спробуєш знову, наприклад через тиждень.',
  },

  encouragement: [
    'Ти щойно назвав англійською свій наступний крок, і для цього знадобилися аж дві граматичні конструкції.',
    'Навіть якщо відповіді знову не буде, ти вже не лише чекаєш.',
  ],

  // Типова відповідь рівня A2 з помилками, які роблять україномовні.
  demoTranscript: 'While I waiting, I going to take English class. If I will not hear nothing by Friday, I will call again. I will try one more time next week.',
};
