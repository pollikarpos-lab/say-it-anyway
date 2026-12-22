// Маршрут «Втома», день 6 — «Попросити про допомогу».
//
// Як і в решті маршрутів, шостий день адресує відповідь іншій людині, а
// не собі. Тут це прохання: саме те, що людині на двох роботах найважче
// вимовити — і рідною мовою теж.

export const LESSON_TIRED6 = {
  route: 'tired-7',
  day: 6,
  kind: 'open',
  passageId: 'exo18.17-18',
  title: 'Попросити про допомогу',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Мойсей з ранку до вечора все робив сам, аж поки тесть не сказав йому прямо: «Не потрапиш ти чинити її сам один». Сьогодні ти вперше звернешся англійською до іншої людини й ввічливо попросиш про допомогу.',
    open: 'У цій історії чоловік з ранку до вечора все робить сам, аж поки близька людина не каже йому прямо: сам ти цього не потягнеш. Сьогодні ти вперше звернешся англійською до іншої людини й ввічливо попросиш про допомогу.',
  },

  lifeQuestion: 'Кого ти можеш попросити про допомогу цього тижня — і про що саме?',
  lifeQuestionNote: 'Звертайся до конкретної людини: колеги, сусідки, начальника, брата. Говори так, ніби вона стоїть перед тобою.',

  targets: [
    {
      id: 'couldyouhelpmewith', en: 'Could you help me with…?', uk: 'Ти не міг би / Ви не могли б допомогти мені з…?',
      note: 'Could звучить м’якше й ввічливіше, ніж can. Після with іменник: help me with the kids, help me with this form.',
      example: 'Could you help me with this form?',
      match: [/\bcould\s+you\s+help\s+me\s+with\b/i],
    },
    {
      id: 'wouldyoumind', en: 'Would you mind …ing?', uk: 'Ви не заперечуватимете, якщо…? / Чи не могли б ви…?',
      note: 'Після mind дієслово з -ing: would you mind picking up, а не would you mind to pick up. Відповідь «No, not at all» означає «так, звісно».',
      example: 'Would you mind picking up the kids today?',
      match: [/\bwould\s+you\s+mind\s+[a-z]+ing\b/i],
    },
    {
      id: 'isitokayifi', en: 'Is it okay if I…?', uk: 'Нічого, якщо я…?',
      note: 'Після if теперішній час, навіть коли йдеться про завтра: is it okay if I leave early, а не if I will leave.',
      example: 'Is it okay if I leave an hour early on Friday?',
      match: [/\bis\s+it\s+(?:okay|ok|alright|all\s+right)\s+if\s+i\b/i],
    },
  ],

  sampleAnswer: {
    text: 'Marta, could you help me with the kids this Thursday? I have a late shift again. Would you mind picking them up from school? Is it okay if I come for them at nine?',
    level: 'A2–B1',
    note: 'Звертання → прохання → пояснення → уточнення. Ввічливо, але без зайвих вибачень.',
  },

  voicePrompt: {
    christian: 'Скажи це вголос англійською так, ніби ця людина поруч. Просити — не соромно.',
    open: 'Скажи це вголос англійською так, ніби ця людина поруч. Просити — не соромно.',
  },

  practice: {
    christian: { title: 'Коротка молитва', body: 'Господи, мені важко просити: я звик усе робити сам. Дай мені сміливості попросити й мудрості прийняти допомогу.' },
    open: { title: 'Хвилина для себе', body: 'Подумай: якби близька людина несла стільки, скільки несеш ти, що б ти їй сказав? Спробуй сказати це й собі.' },
  },

  step: {
    christian: 'Сьогодні або завтра попроси когось про одну конкретну допомогу — англійською чи українською.',
    open: 'Сьогодні або завтра попроси когось про одну конкретну допомогу — англійською чи українською.',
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
      'комусь удома, хто точно допоміг би, якби знав',
      'колезі, який поруч щодня',
      'сусідові, повз якого ти щодня проходиш',
    ],
    line: "Could you help me with…?",
    lineUk: 'Можеш допомогти мені з…?',
    rescue: 'Can you say that again, please?',
    rescueUk: 'Можеш повторити, будь ласка?',
  },

  encouragement: [
    'Ти щойно ввічливо звернувся до людини англійською. Саме це знадобиться на роботі й у школі дітей.',
    'Попросити про допомогу — це не слабкість, а вміння. І ти його щойно потренував.',
  ],

  // Типова відповідь рівня A2 з помилками, які роблять україномовні.
  demoTranscript: 'Marta, could you help me with kids this Thursday? I have late shift again. Would you mind to pick up them from school? Is it okay if I will come at nine?',
};
