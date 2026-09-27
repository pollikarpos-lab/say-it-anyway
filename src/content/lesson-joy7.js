// Маршрут «Помітити, що вже є», день 7 — «Що для мене радість тепер».
// Монолог.
//
// Псалом написаний після повернення з полону: радість там стоїть одразу
// після дуже довгого важкого, і далі в тексті йде прохання повернути
// решту. Тобто фінал маршруту не вдає, що все добре. Він про те, як
// звучить людина, коли щось нарешті зрушило.

export const LESSON_JOY7 = {
  route: 'joy-7',
  day: 7,
  kind: 'monologue',
  // Текст обіцяє «півтори хвилини» — межа стоїть поруч із цією обіцянкою.
  maxRecordingMs: 90_000,
  passageId: 'psa125.1-3',
  title: 'Що для мене радість тепер',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Останній день. Говоритимеш довше за всі попередні — півтори хвилини замість тридцяти секунд. І це буде та сама відкрита відповідь, що в день 3, тільки через тиждень.',
    open: 'Останній день. Говоритимеш довше за всі попередні — півтори хвилини замість тридцяти секунд. І це буде та сама відкрита відповідь, що в день 3, тільки через тиждень.',
  },

  lifeQuestion: 'Що для тебе радість тепер — і що змінилося за цей тиждень?',
  lifeQuestionNote: 'Три частини: як було тиждень тому, що ти зробив, що помічаєш тепер. Не поспішай — сьогодні можна говорити довго.',

  targets: [
    {
      id: 'beforethisweek', en: 'Before this week…', uk: 'До цього тижня…',
      note: 'Рамка всієї розповіді. Після неї минулий час: before this week I didn’t, I never, I was.',
      example: "Before this week I didn't notice any of it.",
      match: [/\bbefore\s+this\s+week\b/i],
    },
    {
      id: 'inoticemore', en: 'I notice more now.', uk: 'Тепер я помічаю більше.',
      note: 'More після дієслова: I notice more, I talk more. Now ставлять у кінці речення.',
      example: 'Nothing changed around me, but I notice more now.',
      match: [/\bnotice\s+more\b/i],
    },
    {
      id: 'joyisnot', en: 'Joy is not…, it is…', uk: 'Радість — це не…, а…',
      note: 'Дві половини одного речення. Друга обов’язково з it is, інакше думка обривається.',
      example: 'Joy is not a big event, it is something small I almost missed.',
      match: [/\bjoy\s+is\s+not\b/i],
    },
  ],

  sampleAnswer: {
    text: 'Before this week I could not say what made me glad, because I never stopped to look. I said one small thing out loud on the first day and it felt strange. This week I thanked my old teacher, and she wrote back the same evening. Nothing changed around me, but I notice more now. Joy is not a big event for me, it is something small I almost missed.',
    level: 'A2–B1',
    note: 'Як було → що ти зробив → що помічаєш тепер. Три частини, і жодна не обіцяє, що все стало добре.',
  },

  voicePrompt: {
    christian: 'Говори довго. Це остання відповідь маршруту, і ніхто тебе не перерве.',
    open: 'Говори довго. Це остання відповідь маршруту, і ніхто тебе не перерве.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'У псалмі одразу після радості йде прохання повернути решту. Подякуй за те, що зрушило, — і попроси за те, що ще ні. В одній молитві, без переходу.',
    },
    open: {
      title: 'Хвилина для себе',
      body: '«Немов би у сні» — це про стан, коли добре вже сталося, а повірити ще не встиг. Зауваж, чи знайоме тобі таке.',
    },
  },

  step: {
    christian: 'Маршрут закінчено. Сьогодні ввечері назви одну добру річ цього дня — так само, як у перший день.',
    open: 'Маршрут закінчено. Сьогодні ввечері назви одну добру річ цього дня — так само, як у перший день.',
  },

  encouragement: [
    'Тиждень тому цієї розмови не було.',
    'Ти сказав це англійською — і сказав про себе правду.',
  ],

  // Демо для mock-режиму: довша відповідь із помилками, типовими для
  // монологу — минулий час, артиклі, порядок слів.
  demoTranscript: 'Before this week I can’t say what make me glad, because I never stop to look. I say one small thing out loud on first day and it feel strange. This week I thank to my teacher and she write me back same evening. Nothing change around me, but I notice more now. Joy is not big event for me, is something small I almost miss.',
};
