// Маршрут «Те, що я досі ношу», день 2 — «Що саме сталося». Режим template.
//
// Рамка вчить конструкцію «I was hurt when … and I still … about it».
// Два сенси. Перший — змусити назвати КОНКРЕТНО: не «він погана людина»,
// а «коли він сказав ось це». Другий — розділити подію і те, що вона з
// тобою робить досі. Це різні речі, і людина зазвичай тримає їх одним
// клубком.

export const LESSON_FORG2 = {
  route: 'forgive-7',
  day: 2,
  kind: 'template',
  passageId: 'mrk11.25',
  title: 'Що саме сталося',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'template',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Учора ти визнав, що щось досі з тобою. Сьогодні скажеш, що саме сталося — і це вже буде твоє речення, а не повторення за диктором.',
    open: 'Учора ти визнав, що щось досі з тобою. Сьогодні скажеш, що саме сталося — і це вже буде твоє речення, а не повторення за диктором.',
  },

  lifeQuestion: 'Що саме було сказано або зроблено — одним реченням, без передісторії?',
  lifeQuestionNote: 'Найважче тут — не пояснювати. Передісторія завжди здається потрібною, але за нею зазвичай ховається те, що насправді болить.',

  targets: [
    {
      id: 'hurtwhen', en: 'I was hurt when …', uk: 'Мені стало боляче, коли…',
      note: 'Після when іде ціле речення з підметом і присудком: when he said, when she left. Не «when his words».',
      example: 'I was hurt when he said it in front of everyone.',
      match: [/\bi\s+was\s+hurt\s+when\s+\w+/i],
    },
    {
      id: 'stillangry', en: 'I’m still angry about it.', uk: 'Я досі злий через це.',
      note: 'Angry ABOUT — про подію, angry WITH — на людину. Різниця важлива: «angry about it» лишає розмову про вчинок, а не про особу.',
      example: 'It was a year ago and I’m still angry about it.',
      match: [/\b(i(?:'|’)?m|i\s+am)\s+still\s+angry\s+about\b/i],
    },
    {
      id: 'neversaid', en: 'I never said anything.', uk: 'Я нічого не сказав.',
      note: 'В англійському реченні одне заперечення. «I never said anything», не «I never said nothing» — друге означало б протилежне.',
      example: 'I never said anything, and that is part of the problem.',
      match: [/\bi\s+never\s+said\s+anything\b/i],
    },
  ],

  template: {
    title: 'Збери своє речення',
    lead: 'Обери те, що справді про тебе. Ніхто цього не побачить, крім тебе.',
    frame: [
      { type: 'text', value: 'I was hurt when ' },
      { type: 'slot', id: 'what' },
      { type: 'text', value: ', and I still ' },
      { type: 'slot', id: 'now' },
      { type: 'text', value: ' about it.' },
    ],
    slots: {
      what: {
        label: 'Що сталося',
        options: [
          { en: 'someone said something in front of others', uk: 'хтось сказав при інших' },
          { en: 'someone broke a promise', uk: 'хтось не дотримав слова' },
          { en: 'someone stopped talking to me', uk: 'хтось перестав зі мною говорити' },
          { en: 'someone took the credit for my work', uk: 'хтось приписав собі мою роботу' },
          { en: 'someone was not there when I needed them', uk: 'когось не було поруч, коли було треба' },
          { en: 'someone told other people my story', uk: 'хтось розповів іншим моє' },
        ],
      },
      now: {
        label: 'Що це з тобою робить досі',
        options: [
          { en: 'feel angry', uk: 'злюся' },
          { en: 'think about it', uk: 'думаю про це' },
          { en: 'avoid that person', uk: 'уникаю тієї людини' },
          { en: 'say nothing', uk: 'мовчу' },
          { en: 'feel like a fool', uk: 'почуваюся дурнем' },
          { en: 'keep my distance', uk: 'тримаю дистанцію' },
        ],
      },
    },
    hint: 'Це вже твоє речення, а не вправа з підручника. Завтра ти скажеш таке саме без рамки.',
  },

  voicePrompt: {
    christian: 'Скажи це речення вголос англійською. Не поспішай — назвати вголос те, що мовчало роками, важче, ніж здається.',
    open: 'Скажи це речення вголос англійською. Не поспішай — назвати вголос те, що мовчало роками, важче, ніж здається.',
  },

  sampleAnswer: {
    text: 'I was hurt when someone broke a promise, and I still think about it.',
    level: 'A2',
    note: 'Одне речення, дві частини: що було і що лишилося. Більше сьогодні не треба.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Марко каже просто: «як маєте що проти кого». Назви Богові це «щось» своїми словами — без прикрас і без того, щоб робити з нього більше або менше, ніж воно є.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Перечитай своє речення. Зверни увагу, наскільки воно коротше за ту історію, яку ти зазвичай собі розповідаєш.',
    },
  },

  step: {
    christian: 'Сьогодні нічого не пиши тій людині. Але спитай себе один раз: чи знає вона взагалі, що зачепила?',
    open: 'Сьогодні нічого не пиши тій людині. Але спитай себе один раз: чи знає вона взагалі, що зачепила?',
  },

  encouragement: [
    'Ти щойно назвав англійською те, про що зазвичай мовчать і рідною.',
    'Завтра — без рамки, своїми словами.',
  ],

  // Демо для mock-режиму: типові помилки — подвійне заперечення,
  // «angry on», пропущене was.
  demoTranscript: 'I was hurt when my friend say it to other people. I never said nothing. I am still angry on him, but I not want to talk about this.',
};
