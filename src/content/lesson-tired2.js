// Маршрут «Втома», день 2 — «На що не вистачає сил». Режим template.
//
// Контентний чат дав три окремі рамки з шістьма варіантами кожна, бо не
// знав, як влаштований шаблон у коді. Тут вони зведені в одну рамку —
// саме так, як її малює екран. Українські підписи до варіантів дописані
// тут: у чернетці була тільки англійська.
//
// ЧОМУ ДВА СЛОТИ, А НЕ ТРИ. Три слоти складалися в речення на двадцять
// слів — найдовше в застосунку, причому на другий день. У всіх шести
// попередніх маршрутах день 2 влаштований однаково: три конструкції
// вивчаються, а рамка збирає дві з них. Третя («After work, I usually…»)
// лишається серед конструкцій дня і йде в зразкову відповідь — людина
// може вжити її голосом, але не мусить вимовити все одним реченням.
// Тестувальниця 13.11 казала саме про це: програма заважка.

export const LESSON_TIRED2 = {
  route: 'tired-7',
  day: 2,
  kind: 'template',
  passageId: 'mrk6.31',
  title: 'На що не вистачає сил',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'template',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Учні Ісуса так багато працювали, що не мали коли навіть поїсти. І Він сказав їм не «працюйте краще», а «трохи спочиньте». Сьогодні ти складеш три речення про свій звичайний день, обираючи слова з готових варіантів.',
    open: 'У сьогоднішньому тексті люди так багато працюють, що не мають коли навіть поїсти. І їм кажуть не «працюйте краще», а «трохи відпочиньте». Сьогодні ти складеш три речення про свій звичайний день, обираючи слова з готових варіантів.',
  },

  lifeQuestion: 'На що тобі останнім часом не вистачає сил або часу?',
  lifeQuestionNote: 'Не шукай найкращого варіанта. Обирай той, що правдивий саме для тебе.',

  targets: [
    {
      id: 'imtootiredto', en: 'I’m too tired to…', uk: 'Я так втомився, що не можу…',
      note: 'Too + прикметник + to + дієслово. Не «too tired for cook»: після to йде дієслово без закінчень.',
      example: 'I’m too tired to cook tonight.',
      match: [/\bi(?:'|’)?m\s+too\s+tired\s+to\s+[a-z]+/i, /\bi\s+am\s+too\s+tired\s+to\s+[a-z]+/i],
    },
    {
      id: 'idontevenhavetime', en: 'I don’t even have time to…', uk: 'У мене навіть немає часу…',
      note: 'Even стоїть перед have і підсилює: «навіть». Після to знову дієслово: time to eat, а не time for eat.',
      example: 'Some days I don’t even have time to eat.',
      match: [/\bi\s+don(?:'|’)?t\s+even\s+have\s+time\s+to\s+[a-z]+/i, /\bi\s+do\s+not\s+even\s+have\s+time\s+to\s+[a-z]+/i],
    },
    {
      id: 'afterworkiusually', en: 'After work, I usually…', uk: 'Після роботи я зазвичай…',
      note: 'Usually стоїть перед дієсловом: I usually cook, а не I cook usually. Дієслово в простому теперішньому, без -ing.',
      example: 'After work, I usually fall asleep on the couch.',
      match: [/\bafter\s+work,?\s+i\s+usually\b/i],
    },
  ],

  template: {
    title: 'Збери своє речення',
    lead: 'Обери те, що справді про тебе. Ніхто цього не побачить, крім тебе.',
    frame: [
      { type: 'text', value: 'I’m too tired to ' },
      { type: 'slot', id: 'tired' },
      { type: 'text', value: ', and I don’t even have time to ' },
      { type: 'slot', id: 'time' },
      { type: 'text', value: '.' },
    ],
    slots: {
      tired: {
        label: 'На що не вистачає сил',
        options: [
          { en: 'cook', uk: 'готувати' },
          { en: 'call my mom', uk: 'подзвонити мамі' },
          { en: 'think', uk: 'думати' },
          { en: 'go out', uk: 'кудись іти' },
          { en: 'read', uk: 'читати' },
          { en: 'talk to anyone', uk: 'з кимось говорити' },
        ],
      },
      time: {
        label: 'На що немає часу',
        options: [
          { en: 'eat', uk: 'поїсти' },
          { en: 'sleep', uk: 'поспати' },
          { en: 'sit down', uk: 'присісти' },
          { en: 'call home', uk: 'подзвонити додому' },
          { en: 'rest', uk: 'відпочити' },
          { en: 'see my friends', uk: 'побачитися з друзями' },
        ],
      },
    },
    hint: 'Це вже твоє речення про твій день. Завтра ти скажеш таке саме без рамки.',
  },

  sampleAnswer: {
    text: 'I’m too tired to call my mom, and I don’t even have time to eat. After work, I usually fall asleep on the couch.',
    level: 'A2',
    note: 'Три рамки, у кожну по одному варіанту. Чесно і без прикрас.',
  },

  voicePrompt: {
    christian: 'Склади речення і скажи його вголос. Обирай не гарний варіант, а правдивий.',
    open: 'Склади речення і скажи його вголос. Обирай не гарний варіант, а правдивий.',
  },

  practice: {
    christian: { title: 'Коротка молитва', body: 'Господи, зараз мені не вистачає часу навіть на прості речі. Нагадай мені, що відпочинок не є лінощами. Допоможи знайти сьогодні хоч кілька хвилин тиші.' },
    open: { title: 'Хвилина для себе', body: 'Згадай одну річ, на яку тобі сьогодні не вистачило часу. Не картай себе, просто поміть її. Іноді «не встиг» означає «зробив забагато іншого».' },
  },

  step: {
    christian: 'Сьогодні поїж хоча б раз не поспіхом: сидячи й без телефону.',
    open: 'Сьогодні поїж хоча б раз сидячи й без телефону, хай навіть десять хвилин.',
  },

  encouragement: [
    'Ти склав три живі англійські речення, і кожне з них про твоє справжнє життя.',
    'Завтра будуть уже твої власні слова.',
  ],

  // Типова відповідь рівня A2 з помилками, які роблять україномовні.
  demoTranscript: 'I’m too tired for cook. I don’t even have time for eat. After work I usually sleeping on the couch.',
};
