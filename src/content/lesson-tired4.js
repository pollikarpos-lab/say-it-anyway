// Маршрут «Втома», день 4 — «День, коли сил не лишилося». Минулий час.

export const LESSON_TIRED4 = {
  route: 'tired-7',
  day: 4,
  kind: 'open',
  passageId: 'jhn4.6',
  title: 'День, коли сил не лишилося',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Навіть Ісус утомився з дороги й просто сів біля криниці. Євангеліє не соромиться цієї втоми. Сьогодні згадай свій день, коли сил не лишилося зовсім, і розкажи про нього в минулому часі.',
    open: 'У цьому короткому рядку людина просто втомилася з дороги й сіла. Текст не пояснює і не виправдовує цієї втоми. Сьогодні згадай свій день, коли сил не лишилося зовсім, і розкажи про нього в минулому часі.',
  },

  lifeQuestion: 'Згадай один день, коли сил не лишилося зовсім. Що тоді сталося і що ти зробив?',
  lifeQuestionNote: 'Говори про те, що вже минуло. Історія не мусить мати доброго кінця.',

  targets: [
    {
      id: 'irememberonedaywhen', en: 'I remember one day when…', uk: 'Я пам’ятаю один день, коли…',
      note: 'Після when розповідь іде в минулому часі: when I worked, а не when I work.',
      example: 'I remember one day when I worked sixteen hours.',
      match: [/\bi\s+remember\s+(?:one|a|the)\s+day\s+when\b/i],
    },
    {
      id: 'iwassoexhaustedthat', en: 'I was so exhausted that…', uk: 'Я був такий виснажений, що…',
      note: 'So + прикметник + that: «такий…, що». У розмові that часто пропускають: I was so exhausted I fell asleep.',
      example: 'I was so exhausted that I forgot my keys at work.',
      match: [/\bi\s+was\s+so\s+(?:exhausted|tired)(?:\s+that)?\s+i\b/i],
    },
    {
      id: 'ididnthavethestrengthto', en: 'I didn’t have the strength to…', uk: 'У мене не було сил…',
      note: 'Після didn’t завжди перша форма: didn’t have, а не didn’t had. Минулий час уже показує didn’t.',
      example: 'I didn’t have the strength to cook dinner.',
      match: [/\bi\s+didn(?:'|’)?t\s+have\s+(?:the\s+)?strength\s+to\b/i, /\bi\s+did\s+not\s+have\s+(?:the\s+)?strength\s+to\b/i],
    },
  ],

  sampleAnswer: {
    text: 'I remember one day when I worked two shifts in a row. I was so exhausted that I fell asleep in my car in the parking lot. I didn’t have the strength to drive home for an hour.',
    level: 'A2–B1',
    note: 'Коли це було → що сталося → чого вже не було сил зробити. Без висновків і без моралі.',
  },

  voicePrompt: {
    christian: 'Розкажи це англійською, як розповідав би другові. Не треба, щоб історія була повчальною, головне, щоб вона була твоя.',
    open: 'Розкажи це англійською, як розповідав би другові. Не треба, щоб історія була повчальною, головне, щоб вона була твоя.',
  },

  practice: {
    christian: { title: 'Коротка молитва', body: 'Господи, Ти знаєш, що таке втома з дороги. Дякую, що мені не треба соромитися своєї. Будь зі мною і в ті дні, коли сил немає.' },
    open: { title: 'Хвилина для себе', body: 'Подумай про той важкий день не як про поразку, а як про межу, до якої ти тоді дійшов. Що ця межа тобі показала?' },
  },

  step: {
    christian: 'Сьогодні зроби одну паузу посеред дня: сядь на п’ять хвилин і нічого не роби.',
    open: 'Сьогодні зроби одну паузу посеред дня: п’ять хвилин без справ і без телефону.',
  },

  encouragement: [
    'Розповісти про минуле англійською — це вже інший рівень. Ти щойно це зробив.',
    'Минулий час дається україномовним найважче, і ти з ним упорався.',
  ],

  // Типова відповідь рівня A2 з помилками, які роблять україномовні.
  demoTranscript: 'I remember one day when I work two shift. I was so exhausted that I sleep in the car. I didn’t had strength to drive home.',
};
