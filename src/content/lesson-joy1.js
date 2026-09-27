// Маршрут «Помітити, що вже є», день 1 — «Цей день». Режим shadowing.
//
// Четвертий маршрут, і знову легкий перший день. Різниця в тому, ЩО
// людина повторює. Після страху, самотності й порівняння це перші фрази
// в застосунку, які не коштують зізнання. Їх незручність інша: сказати
// «сьогодні було добре» важко не тому, що соромно, а тому, що людина
// зазвичай цього не помічає.

export const LESSON_JOY1 = {
  route: 'joy-7',
  day: 1,
  kind: 'shadowing',
  passageId: 'psa117.24',
  title: 'Цей день',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'consent', 'shadow', 'complete'],

  intro: {
    christian: 'Новий маршрут і легкий початок: слухаєш і повторюєш уголос три короткі фрази. Цього разу вони не про важке — і саме тому їх незвично казати.',
    open: 'Новий маршрут і легкий початок: слухаєш і повторюєш уголос три короткі фрази. Цього разу вони не про важке — і саме тому їх незвично казати.',
  },

  lifeQuestion: 'Що доброго сталося сьогодні — хоч найменше?',
  lifeQuestionNote: 'Не «що доброго взагалі в житті». Саме сьогодні, і саме дрібниця: тепла вода, хтось притримав двері, тиша на п’ять хвилин.',

  targets: [
    {
      id: 'todaywasgood', en: 'Today was good.', uk: 'Сьогодні було добре.',
      note: 'Was — минулий час від is. День уже відбувся, тому was, а не «today is good» наприкінці дня.',
      example: 'Nothing special happened. Today was good.',
      match: [/\btoday\s+was\s+good\b/i],
    },
    {
      id: 'almostmissed', en: 'I almost missed it.', uk: 'Я ледь не проґавив це.',
      note: 'Almost перед дієсловом означає «ледь не»: I almost missed, I almost forgot. Без almost виходить протилежне за змістом.',
      example: 'The light on the wall at six. I almost missed it.',
      match: [/\bi\s+almost\s+missed\b/i],
    },
    {
      id: 'onegoodthing', en: 'One good thing happened.', uk: 'Сталася одна добра річ.',
      note: 'Happen не вимагає додатка: something happened. Не «happened to me», якщо не йдеться саме про тебе.',
      example: 'It was a long day, but one good thing happened.',
      match: [/\bone\s+good\s+thing\s+happened\b/i],
    },
  ],

  shadow: {
    title: 'Слухай і повторюй',
    lead: 'Три фрази. Послухай, натисни мікрофон і скажи вголос. Ніхто це не перевіряє й не оцінює — запис лишається у твоєму браузері.',
    items: [
      { id: 'todaywasgood', text: 'Today was good.', uk: 'Сьогодні було добре.' },
      { id: 'almostmissed', text: 'I almost missed it.', uk: 'Я ледь не проґавив це.' },
      { id: 'onegoodthing', text: 'One good thing happened.', uk: 'Сталася одна добра річ.' },
    ],
    doneLine: 'Три речення, у яких немає нічого героїчного. Саме тому їх рідко кажуть уголос.',
  },

  trophyLine: 'One good thing happened.',
  trophyFoot: 'Чотири слова, які закривають день інакше.',

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Псалом каже про день, що вже настав, а не про кращий. Подякуй за сьогоднішній — конкретно, за одну річ, не за «все загалом».',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Згадай сьогоднішній день із кінця в початок і зупинись на першому, що було добре. Зазвичай воно знаходиться швидше, ніж очікуєш.',
    },
  },

  step: {
    christian: 'Сьогодні ввечері назви вголос одну добру річ цього дня. Хоч самому собі, хоч комусь удома.',
    open: 'Сьогодні ввечері назви вголос одну добру річ цього дня. Хоч самому собі, хоч комусь удома.',
  },

  encouragement: 'Помічати — це навичка, а не характер. Її тренують так само, як і мову.',
};
