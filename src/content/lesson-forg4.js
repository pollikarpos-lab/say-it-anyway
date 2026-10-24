// Маршрут «Те, що я досі ношу», день 4 — «День, коли це сталося».
// Одна конкретна сцена з минулого, минулий час.
//
// Уривок про Йосипа взято саме тут, а не в кінці, і це важливо. Йосип
// говорить через двадцять років — не в день, коли його продали. День 4
// про те, щоб згадати сцену, а не про те, щоб знайти в ній сенс.
// Застереження в коментарі до уривка сказане прямо: цей текст НЕ
// означає, що кожне зло має прихований добрий сенс.

export const LESSON_FORG4 = {
  route: 'forgive-7',
  day: 4,
  kind: 'open',
  passageId: 'gen50.19-20',
  title: 'День, коли це сталося',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Сьогодні — одна конкретна сцена з минулого. Не вся історія, а той самий день: де ти був, що почув, що зробив. Минулий час.',
    open: 'Сьогодні — одна конкретна сцена з минулого. Не вся історія, а той самий день: де ти був, що почув, що зробив. Минулий час.',
  },

  lifeQuestion: 'Згадай той день. Де ти був і що саме сталося?',
  lifeQuestionNote: 'Не пояснюй, чому це було несправедливо — просто опиши. Деталі, які здаються зайвими (кімната, час доби, хто ще був поруч), зазвичай і є тим, що пам’ять зберегла найкраще.',

  targets: [
    {
      id: 'happenedago', en: 'It happened … years ago.', uk: 'Це сталося… років тому.',
      note: 'Ago ставиться ПІСЛЯ проміжку часу: two years ago, a month ago. Не «ago two years». І речення завжди в простому минулому.',
      example: 'It happened three years ago, but I remember the room.',
      match: [/\b(happened|was)\b[^.!?]{0,30}\bago\b/i],
    },
    {
      id: 'didntsay', en: 'I didn’t say anything.', uk: 'Я нічого не сказав.',
      note: 'Після didn’t дієслово стоїть у простій формі: didn’t say, не «didn’t said». Найчастіша помилка українців у минулому часі.',
      example: 'I just stood there and I didn’t say anything.',
      match: [/\b(didn(?:'|’)?t|did\s+not)\s+say\b/i],
    },
    {
      id: 'couldnt', en: 'I couldn’t believe it.', uk: 'Я не міг у це повірити.',
      note: 'Couldn’t — минулий час від can’t. Після нього теж проста форма дієслова: couldn’t believe, couldn’t speak.',
      example: 'When she said that, I couldn’t believe it.',
      match: [/\b(couldn(?:'|’)?t|could\s+not)\s+\w+/i],
    },
  ],

  sampleAnswer: {
    text: 'It happened four years ago, at my brother’s kitchen table. He said I never helped the family, and our mother was in the room. I couldn’t believe it. I didn’t say anything, I just left.',
    level: 'A2–B1',
    note: 'Коли → де → що було сказано → що ти зробив. Жодної оцінки, жодного «він несправедливий».',
  },

  voicePrompt: {
    christian: 'Скажи це вголос англійською, у минулому часі. Якщо зіб’єшся — почни спочатку, це нормально.',
    open: 'Скажи це вголос англійською, у минулому часі. Якщо зіб’єшся — почни спочатку, це нормально.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Йосип не сказав, що нічого не було. «Ви задумували зло» лишилося в реченні. Скажи Богові те, що сталося, не пом’якшуючи — і не поспішай додавати, що з цього вийшло добре.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Між тим днем і сьогоднішнім минув час. Зауваж, скільки саме — і що ти з того часу прожив.',
    },
  },

  step: {
    christian: 'Сьогодні нічого не роби з тією сценою. Просто зауваж, що ти згадав її і лишився цілий.',
    open: 'Сьогодні нічого не роби з тією сценою. Просто зауваж, що ти згадав її і лишився цілий.',
  },

  encouragement: 'Ти розповів англійською те, що досі було тільки картинкою в голові.',

  demoTranscript: 'It happen four years ago in my brother kitchen. He say I never help the family and my mother was in the room. I couldnt believed it. I didnt said nothing, I just go away.',
};
