// Маршрут «Чекати й не знати», день 2 — «Знову й знову перевіряти».
// Режим template.
//
// Як і в темі «Коли сил немає», три рамки чернетки зведені в одну з
// двома слотами — так влаштований день 2 у всіх маршрутах. Третя
// конструкція («There’s still no…») лишається серед конструкцій дня і
// йде в зразкову відповідь. Українські підписи до варіантів дописані тут.

export const LESSON_WAIT2 = {
  route: 'wait-7',
  day: 2,
  kind: 'template',
  passageId: 'gen8.8-9',
  title: 'Знову й знову перевіряти',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'template',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Ной випустив голубку, щоб дізнатися, чи спала вода, а вона повернулася ні з чим. Знайоме відчуття, коли знову перевіряєш пошту, телефон чи новини, а там нічого. Сьогодні ти складеш речення, обираючи слова з готових варіантів.',
    open: 'У цій давній історії людина випускає голубку, щоб дізнатися, чи спала вода, а та повертається ні з чим. Знайоме відчуття, коли знову перевіряєш пошту, телефон чи новини, а там нічого. Сьогодні ти складеш речення, обираючи слова з готових варіантів.',
  },

  lifeQuestion: 'Що ти перевіряєш знову й знову, поки чекаєш?',
  lifeQuestionNote: 'Не шукай найкращого варіанта. Обирай той, що правдивий саме для тебе.',

  targets: [
    {
      id: 'imwaitingfor', en: 'I’m waiting for…', uk: 'Я чекаю на…',
      note: 'Після wait завжди for: waiting for news, а не waiting news. Не пропускай am: I’m waiting.',
      example: 'I’m waiting for news from home.',
      match: [/\bi(?:'|’)?m\s+waiting\s+for\b/i, /\bi\s+am\s+waiting\s+for\b/i],
    },
    {
      id: 'ikeepchecking', en: 'I keep checking…', uk: 'Я весь час перевіряю…',
      note: 'Keep + дієслово з -ing означає «весь час, знову й знову»: I keep checking, а не I keep check.',
      example: 'I keep checking my phone.',
      match: [/\bi\s+keep\s+checking\b/i],
    },
    {
      id: 'theresstillno', en: 'There’s still no…', uk: 'Досі немає…',
      note: 'There’s still no + іменник: there’s still no answer. Не «there is still not answer»: перед іменником ставимо no, а не not.',
      example: 'There’s still no answer from the office.',
      match: [/\bthere(?:'|’)?s\s+still\s+no\b/i, /\bthere\s+is\s+still\s+no\b/i],
    },
  ],

  template: {
    title: 'Збери своє речення',
    lead: 'Обери те, що справді про тебе. Ніхто цього не побачить, крім тебе.',
    frame: [
      { type: 'text', value: 'I’m waiting for ' },
      { type: 'slot', id: 'what' },
      { type: 'text', value: ', and I keep checking ' },
      { type: 'slot', id: 'where' },
      { type: 'text', value: '.' },
    ],
    slots: {
      what: {
        label: 'На що ти чекаєш',
        options: [
          { en: 'news from home', uk: 'новин із дому' },
          { en: 'an answer from immigration', uk: 'відповіді з імміграційної' },
          { en: 'my work permit', uk: 'дозволу на роботу' },
          { en: 'my test results', uk: 'результатів аналізів' },
          { en: 'a call from my family', uk: 'дзвінка від рідних' },
          { en: 'a job offer', uk: 'відповіді про роботу' },
        ],
      },
      where: {
        label: 'Що перевіряєш',
        options: [
          { en: 'my phone', uk: 'телефон' },
          { en: 'my email', uk: 'пошту' },
          { en: 'the news', uk: 'новини' },
          { en: 'my case status online', uk: 'статус справи в інтернеті' },
          { en: 'the mailbox', uk: 'поштову скриньку' },
          { en: 'my messages', uk: 'повідомлення' },
        ],
      },
    },
    hint: 'Це вже твоє речення про твоє очікування. Завтра ти скажеш таке саме без рамки.',
  },

  sampleAnswer: {
    text: 'I’m waiting for news from home, and I keep checking my phone. There’s still no answer.',
    level: 'A2',
    note: 'Рамка плюс одне коротке речення від себе. Чесно і без прикрас.',
  },

  voicePrompt: {
    christian: 'Склади речення і скажи його вголос. Обирай не гарний варіант, а правдивий.',
    open: 'Склади речення і скажи його вголос. Обирай не гарний варіант, а правдивий.',
  },

  practice: {
    christian: { title: 'Коротка молитва', body: 'Господи, я знову перевіряю і знову нічого не бачу. Ти бачиш і це. Дай мені трохи спокою між перевірками.' },
    open: { title: 'Хвилина для себе', body: 'Наступного разу, коли рука потягнеться до телефону, спершу зроби один повільний видих. Перевіряти можна. Але ти — це більше, ніж ці перевірки.' },
  },

  step: {
    christian: 'Сьогодні просто помічай, скільки разів ти перевіряєш телефон. Нічого не змінюй, тільки порахуй.',
    open: 'Сьогодні просто помічай, скільки разів ти перевіряєш телефон. Нічого не змінюй, тільки порахуй.',
  },

  encouragement: [
    'Ти склав три живі англійські речення, і кожне з них про твоє справжнє очікування.',
    'Завтра будуть уже твої власні слова.',
  ],

  // Типова відповідь рівня A2 з помилками, які роблять україномовні.
  demoTranscript: 'I waiting for news from home. I keep check my phone. There is still not answer.',
};
