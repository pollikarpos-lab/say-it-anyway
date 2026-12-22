// Маршрут «Хто я, коли всі попереду», день 6 — «Скажи це йому».
//
// Адресат змінюється: не Бог і не ти сам, а конкретна людина — і
// найчастіше саме та, якій ти заздриш. Сказати вголос, у чому вона
// добра, — найшвидший спосіб перестати з нею змагатися. Не тому, що
// це шляхетно, а тому, що змагання і вдячність не вміщаються разом.

export const LESSON_CMP6 = {
  route: 'compare-7',
  day: 6,
  kind: 'open',
  passageId: 'rom12.4-5',
  title: 'Скажи це йому',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'П’ять днів ти говорив про себе. Сьогодні — до когось іншого, і найкраще до тієї самої людини, з якою ти себе порівнював. Скажеш їй, у чому вона справді добра.',
    open: 'П’ять днів ти говорив про себе. Сьогодні — до когось іншого, і найкраще до тієї самої людини, з якою ти себе порівнював. Скажеш їй, у чому вона справді добра.',
  },

  lifeQuestion: 'У чому та людина справді добра — і чи казав ти їй це коли-небудь?',
  lifeQuestionNote: 'Не загальне «ти молодець». Одна конкретна річ, яку ти справді помітив і яку вона, можливо, за собою не помічає.',

  targets: [
    {
      id: 'goodat', en: 'You are good at…', uk: 'Ти добре вмієш…',
      note: 'Good AT, не «good in». Після at іменник або дієслово з -ing: good at explaining, good at maths.',
      example: 'You are good at explaining things to people who are lost.',
      match: [/\bgood\s+at\s+\w+/i],
    },
    {
      id: 'inoticed', en: 'I noticed that you…', uk: 'Я помітив, що ти…',
      note: 'Noticed — минулий час, бо помітив ти раніше. Після that іде ціле речення.',
      example: 'I noticed that you always wait for the quiet ones to speak.',
      match: [/\bi\s+noticed\s+that\s+you\b/i],
    },
    {
      id: 'nobodyelse', en: 'Nobody else does it like you.', uk: 'Ніхто інший так не робить.',
      note: 'Nobody — третя особа однини, тому does, а не do. Найчастіша помилка в цій фразі.',
      example: 'Many people can teach, but nobody else does it like you.',
      match: [/\bnobody\s+else\s+does\b/i],
    },
  ],

  sampleAnswer: {
    text: 'I want to tell you something. You are good at explaining things without making people feel stupid. I noticed that you do it with everyone, not only with me. Nobody else does it like you.',
    level: 'A2–B1',
    note: 'Намір → у чому саме добра → де ти це помітив → і чому це рідко. Жодного слова про себе.',
  },

  voicePrompt: {
    christian: 'Скажи це так, ніби ця людина стоїть перед тобою. Звертайся до неї, не до себе.',
    open: 'Скажи це так, ніби ця людина стоїть перед тобою. Звертайся до неї, не до себе.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Текст каже: члени одного тіла мають не однакове діяння. Подякуй за те, що та людина вміє робити, — саме за те, чому ти заздрив.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Заздрість і вдячність до однієї людини не вміщаються в голові одночасно. Перевір це на собі просто зараз.',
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
      'тому, кому ти заздрив',
      'колезі, чию роботу ти справді помітив',
      'другові, який зараз попереду тебе',
    ],
    line: "I noticed that you…",
    lineUk: 'Я помітив, що ти…',
    rescue: 'Can you say that again, please?',
    rescueUk: 'Можеш повторити, будь ласка?',
  },

  encouragement: [
    'Сьогодні ти говорив не про себе, а до когось. Це інша англійська.',
    'Завтра останній день.',
  ],

  // Демо для mock-режиму: типові помилки — want say you, good in,
  // пропущений артикль у «a long time ago», nobody else do.
  demoTranscript: 'I want say you something. You are good in explaining things, I noticed it long time ago. Nobody else do it like you, and I never told you that.',
};
