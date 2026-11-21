// Маршрут «Чекати й не знати», день 7 — «Я все ще чекаю». Монолог.
//
// Фінал нічого не обіцяє: відповіді як не було, так і немає. Зразкова
// відповідь закінчується словами «I’m still waiting — but I’m also
// living my life while I wait». Змінюється людина, а не обставини.

export const LESSON_WAIT7 = {
  route: 'wait-7',
  day: 7,
  kind: 'monologue',
  // Текст обіцяє 60–90 секунд — межа стоїть поруч із обіцянкою.
  maxRecordingMs: 90_000,
  passageId: 'psa129.6',
  title: 'Я все ще чекаю',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Псалмоспівець чекає Господа так, як нічна сторожа чекає ранку: вона не може пришвидшити світанок і просто тримає варту. Сьогодні ти говориш 60–90 секунд без підказок про те, на що чекаєш зараз, порівняно з третім днем. Тема не обіцяє, що відповідь уже прийшла, і тобі не треба цього казати.',
    open: 'Цей давній рядок порівнює очікування з нічною вартою, яка чекає ранку й не може його пришвидшити. Сьогодні ти говориш 60–90 секунд без підказок про те, на що чекаєш зараз, порівняно з третім днем. Тема не обіцяє, що відповідь уже прийшла, і тобі не треба цього казати.',
  },

  lifeQuestion: 'На що ти чекаєш зараз — порівняно з тим, що розповідав на третій день? Що змінилося в тобі, навіть якщо відповіді ще немає?',
  lifeQuestionNote: 'Це те саме питання, що й на третій день, тільки тепер з оглядом на тиждень. Чесне «я досі нічого не знаю» — теж добра відповідь.',

  targets: [
    {
      id: 'istilldontknow', en: 'I still don’t know…', uk: 'Я досі не знаю…',
      note: 'Still стоїть перед don’t: I still don’t know. Друге заперечення не потрібне: I still don’t know anything, а не I still don’t know nothing.',
      example: 'I still don’t know when it will happen.',
      match: [/\bi\s+still\s+don(?:'|’)?t\s+know\b/i, /\bi\s+still\s+do\s+not\s+know\b/i],
    },
    {
      id: 'whathaschangedis', en: 'What has changed is…', uk: 'Що змінилося — це…',
      note: 'What has changed (= what’s changed) — present perfect, бо зміна видна зараз. Не «what changed is».',
      example: 'What has changed is how often I check my phone.',
      match: [/\bwhat(?:'|’)?s\s+changed\s+is\b/i, /\bwhat\s+has\s+changed\s+is\b/i],
    },
    {
      id: 'fornow', en: 'For now,…', uk: 'Поки що…',
      note: 'For now — «поки що, на цей момент». Чесно показує, що це не остаточно.',
      example: 'For now, I’m still waiting.',
      match: [/\bfor\s+now\b/i],
    },
  ],

  sampleAnswer: {
    text: 'A week ago I said I was waiting for my work permit. I still don’t know when it will come, and nothing has changed with my case. What has changed is me: I check the website once a day, not ten times. I called my friend, and I took one English class. For now, I’m still waiting — but I’m also living my life while I wait.',
    level: 'A2–B1',
    note: 'Що ти казав тиждень тому → що не змінилося → що змінилося в тобі → де ти зараз. Відповіді досі немає, і ця відповідь цього не приховує.',
  },

  voicePrompt: {
    christian: 'Говори англійською хвилину або трохи більше. Без підказок і без поспіху. Не треба звітувати про новини, просто розкажи, як є.',
    open: 'Говори англійською хвилину або трохи більше. Без підказок і без поспіху. Не треба звітувати про новини, просто розкажи, як є.',
  },

  practice: {
    christian: { title: 'Коротка молитва', body: 'Господи, я досі чекаю і не знаю, коли настане ранок. Дякую, що я чекаю не сам.' },
    open: { title: 'Хвилина для себе', body: 'Згадай один момент цього тижня, коли ти жив, а не лише чекав. Просто визнай: він був.' },
  },

  step: {
    christian: 'Обери одну річ, яку робитимеш наступного тижня, поки чекаєш, — щось, що тримає тебе в житті.',
    open: 'Обери одну річ, яку робитимеш наступного тижня, поки чекаєш, — щось, що тримає тебе в житті.',
  },

  encouragement: [
    'Хвилина англійською без підказок. Тиждень тому це здавалося б неможливим.',
    'Можливо, відповіді ще немає. Але тепер ти вмієш чесно сказати про це англійською.',
  ],

  // Типова відповідь рівня A2 з помилками, які роблять україномовні.
  demoTranscript: 'Week ago I say I wait for my work permit. I still don’t know nothing. What changed is that I check website one time in day. For now I still waiting.',
};
