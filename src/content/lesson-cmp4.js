// Маршрут «Хто я, коли всі попереду», день 4 — «День, коли ти відчув,
// що відстаєш». Минулий час.
//
// Та сама механіка, що й день 4 попередніх маршрутів: одна конкретна
// сцена з минулого замість загального стану. Минулий час тут не випадковий
// — він і є мовна складність дня, і він же робить спогад спогадом, а не
// теперішнім присудом собі.

export const LESSON_CMP4 = {
  route: 'compare-7',
  day: 4,
  kind: 'open',
  passageId: '1sa16.7',
  title: 'День, коли ти відчув, що відстаєш',
  steps: ['intro', 'question', 'scripture-uk', 'scripture-en', 'context', 'phrases', 'sample',
          'consent', 'record', 'review', 'processing', 'transcript', 'corrections', 'improved',
          'save-phrase', 'complete'],

  intro: {
    christian: 'Сьогодні про минуле — одна конкретна сцена, а не загальне відчуття. Мовна складність дня теж у цьому: доведеться говорити в минулому часі, а це саме те, де найчастіше плутаються.',
    open: 'Сьогодні про минуле — одна конкретна сцена, а не загальне відчуття. Мовна складність дня теж у цьому: доведеться говорити в минулому часі, а це саме те, де найчастіше плутаються.',
  },

  lifeQuestion: 'Коли ти вперше відчув, що відстаєш? Що саме тоді сталося?',
  lifeQuestionNote: 'Майже завжди це дрібниця, а не подія: чийсь допис, зустріч однокласників, чужа новина в телефоні. Згадай саме момент, а не висновок, який ти з нього зробив.',

  targets: [
    {
      id: 'thatwaswhen', en: 'That was when I…', uk: 'Саме тоді я…',
      note: 'Рамка спогаду: спершу подія, потім «that was when I…» і минулий час. Дає розповіді точку, а не суцільний стан.',
      example: 'That was when I started checking his page every week.',
      match: [/\bthat\s+was\s+when\s+i\b/i],
    },
    {
      id: 'ifeltlike', en: 'I felt like I was…', uk: 'Я почувався так, ніби…',
      note: 'Felt — минулий час від feel. Після like іде ціле речення: I felt like I was behind. Не «I felt myself».',
      example: 'Everyone was talking about their plans and I felt like I was behind.',
      match: [/\bi\s+felt\s+like\s+i\s+was\b/i],
    },
    {
      id: 'everyoneelse', en: 'everyone else', uk: 'усі інші',
      note: 'Else після everyone, someone, nobody означає «інший, крім нас». Everyone else — усі, крім мене.',
      example: 'It looked like everyone else already knew what to do.',
      match: [/\beveryone\s+else\b/i],
    },
  ],

  sampleAnswer: {
    text: 'Last summer my classmate got a job in a big company and posted about it. I felt like I was behind everyone else, and I did not even finish my own project. That was when I started checking his page every week.',
    level: 'A2–B1',
    note: 'Подія → що ти відчув → що почав робити після цього. Минулий час у кожному реченні.',
  },

  voicePrompt: {
    christian: 'Говори в минулому часі — це було тоді, а не зараз. Якщо форма дієслова загубиться, не зупиняйся: саме це ми потім і розберемо.',
    open: 'Говори в минулому часі — це було тоді, а не зараз. Якщо форма дієслова загубиться, не зупиняйся: саме це ми потім і розберемо.',
  },

  practice: {
    christian: {
      title: 'Коротка молитва',
      body: 'Самуїл дивився на зріст і помилився — і це був пророк. Скажи Богові, за чим ти сам судив про себе того дня: за посадою, за грошима, за чужим дописом.',
    },
    open: {
      title: 'Хвилина для себе',
      body: 'Того дня ти побачив чуже лице — допис, новину, фото. Ти не бачив, що було за ним: скільки років, скільки спроб, чия допомога. Подумай про це хвилину.',
    },
  },

  step: {
    christian: 'Сьогодні спитай одну людину, якій ти заздриш, скільки часу в неї на це пішло. Просто спитай — відповідь майже завжди дивує.',
    open: 'Сьогодні спитай одну людину, якій ти заздриш, скільки часу в неї на це пішло. Просто спитай — відповідь майже завжди дивує.',
  },

  encouragement: [
    'Розповісти про минуле іншою мовою важче, ніж про теперішнє. Ти це зробив.',
    'Завтра — про те, що залежить від тебе.',
  ],

  // Демо для mock-режиму: типові помилки минулого часу — get замість got,
  // теперішній час у розповіді про минуле, everybody замість everyone else.
  demoTranscript: 'Last summer my classmate get a job in big company and post about it. I feel like I was behind everybody, and I didn’t even finish my own project. That was when I start to check his page every week.',
};
