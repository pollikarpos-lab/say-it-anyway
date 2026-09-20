// Маршрут «Хто я, коли всі попереду», день 3 — «З ким саме ти себе
// порівнюєш». Перша відкрита відповідь. З цього дня рахується прогрес,
// і саме з нею порівнюється день 7 — тому питання має бути таким, на
// яке можна відповісти і сьогодні, і через тиждень, отримавши різне.

export const LESSON_CMP3 = {
  route: 'compare-7',
  day: 3,
  kind: 'open',
  passageId: 'gal6.4-5',
  title: 'З ким саме ти себе порівнюєш',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Сьогодні рамки не буде. Скажеш своїми словами, з ким ти себе порівнюєш і в чому саме — двома-трьома реченнями. Саме з цього дня рахується твій прогрес: у сьомий день ти скажеш те саме й почуєш різницю.',
    open: 'Сьогодні рамки не буде. Скажеш своїми словами, з ким ти себе порівнюєш і в чому саме — двома-трьома реченнями. Саме з цього дня рахується твій прогрес: у сьомий день ти скажеш те саме й почуєш різницю.',
  },

  lifeQuestion: 'З ким ти себе порівнюєш — і в чому саме?',
  lifeQuestionNote: 'Друга половина питання важливіша. Не «з усіма», а з однією конкретною людиною і в одній конкретній речі. Зазвичай це хтось, кого ти справді знаєш, а не зірка з екрана.',

  targets: [
    {
      id: 'betterat', en: 'He is better at … than me.', uk: 'Він кращий у… за мене.',
      note: 'Better AT — у чомусь: better at English, better at talking. Не «better in». Після at іде іменник або дієслово з -ing.',
      example: 'He is better at speaking to people than me.',
      match: [/\bbetter\s+at\s+\w+/i],
    },
    {
      id: 'keepthinking', en: 'I keep thinking about it.', uk: 'Я весь час про це думаю.',
      note: 'Keep + -ing означає «продовжую, не можу зупинитися»: keep thinking, keep checking. Не «keep to think».',
      example: 'I saw his post yesterday and I keep thinking about it.',
      match: [/\bkeep\s+thinking\b/i],
    },
    {
      id: 'bothersme', en: 'It bothers me.', uk: 'Мене це зачіпає.',
      note: 'Bother — дієслово, тож «it bothers me», а не «it is bother me». Найкоротший спосіб визнати, що зачепило, не пояснюючи чому.',
      example: 'I do not want to admit it, but it bothers me.',
      match: [/\b(it|this|that)\s+bothers\s+me\b/i],
    },
  ],

  sampleAnswer: {
    text: 'I compare myself to a friend from university. He is better at talking to people than me, and now he has the job I wanted. I keep thinking about it, and it bothers me more than I want to say.',
    level: 'A2–B1',
    note: 'Хто → у чому саме → що це з тобою робить. Три речення, і жодне не про те, що він поганий.',
  },

  voicePrompt: {
    christian: 'Скажи це вголос англійською. Не поспішай і не добирай красивих слів — головне, щоб це було правдою.',
    open: 'Скажи це вголос англійською. Не поспішай і не добирай красивих слів — головне, щоб це було правдою.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Павло пропонує заміну: замість «краще я чи він» — «чи добре я зробив своє діло». Постав собі друге питання вголос і не відповідай одразу.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Спитай себе про ту саму людину інакше: що конкретно я хотів би вміти так, як вона? Це питання має відповідь, на відміну від «хто з нас кращий».',
    },
  },

  step: {
    christian: 'Сьогодні зроби одну маленьку річ зі свого діла — те, що ти відкладав. П’ятнадцяти хвилин досить.',
    open: 'Сьогодні зроби одну маленьку річ зі свого діла — те, що ти відкладав. П’ятнадцяти хвилин досить.',
  },

  encouragement: [
    'Ти щойно назвав це вголос і англійською. Далі буде легше.',
    'Це перша відповідь своїми словами — з нею й порівняємо сьомий день.',
  ],

  // Демо для mock-режиму: типові помилки — compare me замість myself,
  // better in замість better at, keep to think, «is bother».
  demoTranscript: 'I compare me with my friend from university. He is better in programming than me, and he have the job I want. I keep to think about it, and this is bother me.',
};
