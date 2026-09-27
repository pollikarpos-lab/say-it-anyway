// Правка, яка міняє правильне на правильне, — не правка, а дезінформація.
//
// Перший живий запит після полагодження ключа (22.09.2026) повернув
// «go for a walk → take a walk» із підписом «так звучить природніше».
// Обидві форми абсолютно природні; британський ужиток навіть віддає
// перевагу першій. Людина рівня A2 цього не знає — вона повірить і
// запам'ятає. Тобто застосунок, який існує заради природної англійської,
// навчив би неправди.
//
// Це гірше за вже закритий клас «правка, що нічого не змінює»
// (`used to talk → used to talk`): там людина бачила дивину й не вірила
// їй. Тут вона бачить осмислену заміну — і вірить.
//
// Промпт просить модель так не робити. Але промпт — це прохання, і на
// цьому ж проєкті модель уже ігнорувала пряму заборону (зарахувала
// «I'm worried about» тому, хто сказав «I worried about»). Тому тут —
// перевірка, яка працює й тоді, коли прохання проігноровано.

// Скорочення й повна форма — це не помилка ні в який бік. Розгортаємо
// обидві сторони правки однаково: якщо після цього вони збігаються,
// правки не було.
const CONTRACTIONS = [
  ["can't", 'can not'], ['cannot', 'can not'],
  ["won't", 'will not'], ["shan't", 'shall not'],
  ["don't", 'do not'], ["doesn't", 'does not'], ["didn't", 'did not'],
  ["isn't", 'is not'], ["aren't", 'are not'], ["wasn't", 'was not'], ["weren't", 'were not'],
  ["haven't", 'have not'], ["hasn't", 'has not'], ["hadn't", 'had not'],
  ["wouldn't", 'would not'], ["couldn't", 'could not'], ["shouldn't", 'should not'],
  ["mustn't", 'must not'], ["needn't", 'need not'],
  ["i'm", 'i am'], ["you're", 'you are'], ["we're", 'we are'], ["they're", 'they are'],
  ["he's", 'he is'], ["she's", 'she is'], ["it's", 'it is'], ["that's", 'that is'],
  ["there's", 'there is'], ["what's", 'what is'], ["who's", 'who is'], ["let's", 'let us'],
  ["i've", 'i have'], ["you've", 'you have'], ["we've", 'we have'], ["they've", 'they have'],
  ["i'd", 'i would'], ["you'd", 'you would'], ["he'd", 'he would'], ["she'd", 'she would'],
  ["we'd", 'we would'], ["they'd", 'they would'],
  ["i'll", 'i will'], ["you'll", 'you will'], ["he'll", 'he will'], ["she'll", 'she will'],
  ["we'll", 'we will'], ["they'll", 'they will'], ["it'll", 'it will'],
];

// Рівноцінні форми: кожна група — набір варіантів, між якими заміна
// НІЧОГО не виправляє. Список росте тільки з живих випадків, і кожен
// новий рядок мусить мати поряд тест.
//
// Чого тут свідомо НЕМАЄ: пар, де відтінок значення таки різний
// («in the end» / «at the end», «need to» / «have to», «start» /
// «begin»). Занести сюди зайве означало б глушити справжні правки —
// а це рівно та сама шкода, тільки з іншого боку.
export const EQUIVALENT_GROUPS = [
  // ідіоми, однаково природні
  ['go for a walk', 'take a walk', 'have a walk'],
  ['at the weekend', 'on the weekend'],
  ['talk to', 'talk with'],
  ['speak to', 'speak with'],
  ['different from', 'different to', 'different than'],
  ['try to', 'try and'],
  ['a lot of', 'lots of'],
  ['a bit', 'a little bit'],
  ['i think that', 'i think'],
  ['nearly', 'almost'],
  ['everyone', 'everybody'],
  ['someone', 'somebody'],
  ['anyone', 'anybody'],
  ['no one', 'nobody'],
  ['toward', 'towards'],
  ['among', 'amongst'],
  ['while', 'whilst'],
  // британське й американське: правопис
  ['colour', 'color'], ['favourite', 'favorite'], ['neighbour', 'neighbor'],
  ['behaviour', 'behavior'], ['honour', 'honor'], ['labour', 'labor'],
  ['realise', 'realize'], ['organise', 'organize'], ['recognise', 'recognize'],
  ['apologise', 'apologize'], ['practise', 'practice'],
  ['centre', 'center'], ['theatre', 'theater'], ['metre', 'meter'],
  ['travelling', 'traveling'], ['travelled', 'traveled'], ['cancelled', 'canceled'],
  ['maths', 'math'],
  // британське й американське: минулий час
  ['learnt', 'learned'], ['dreamt', 'dreamed'], ['burnt', 'burned'],
  ['spelt', 'spelled'], ['spoilt', 'spoiled'], ['leapt', 'leaped'],
];

// Пари «got / gotten» тут свідомо немає. Пошук іде по межі слова, але
// навіть так це найризикованіша з можливих пар: різниця між ними в
// британському й американському вжитку не суто діалектна, а залежить від
// значення («I've got a car» / «I've gotten a car» — не те саме).

/** Один пробіл, нижній регістр, без розділових і без скорочень. */
export function normalizeFragment(s) {
  let t = String(s == null ? '' : s)
    .replace(/[‘’ʼ´`]/g, "'")
    .toLowerCase();
  for (const [short, long] of CONTRACTIONS) {
    t = t.split(short).join(long);
  }
  return t
    .replace(/[.,!?;:"«»()—–-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Чи ця «правка» насправді нічого не виправляє.
 * @returns {null | 'no-op' | 'equivalent'} причина, або null якщо правка справжня
 */
export function emptySwapReason(before, after, groups = EQUIVALENT_GROUPS) {
  const b = normalizeFragment(before);
  const a = normalizeFragment(after);
  if (!b || !a) return 'no-op';
  if (b === a) return 'no-op';

  for (const group of groups) {
    for (const from of group) {
      const re = wordRe(from);
      if (!re.test(b)) continue;
      for (const to of group) {
        if (to === from) continue;
        if (b.replace(re, to) === a) return 'equivalent';
      }
    }
  }
  return null;
}

// Пошук ТІЛЬКИ по межі слова. Просте входження підрядка тут шкідливе:
// «got» сидить усередині «forgotten», тож заміна підрядком перетворила б
// справжню правку «I forgotten → I forgot» на нібито рівноцінну — і
// проковтнула б її мовчки. Усі записи латиницею, тож \b коректний
// (для кирилиці він не працює — див. коментар у safety.js).
const RE_CACHE = new Map();
function wordRe(s) {
  let re = RE_CACHE.get(s);
  if (!re) {
    re = new RegExp('\\b' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b');
    RE_CACHE.set(s, re);
  }
  return re;
}

/** Повертає текст із відкоченою заміною: after → before, перше входження. */
export function revertSwap(text, before, after) {
  const t = String(text == null ? '' : text);
  const i = t.toLowerCase().indexOf(String(after).toLowerCase());
  if (i < 0) return t;
  return t.slice(0, i) + before + t.slice(i + String(after).length);
}

/**
 * Прибирає порожні правки й відкочує їх у покращеному тексті.
 *
 * Відкат обов'язковий. Інакше екран показав би змінене речення без
 * жодної названої причини — «трохи природніше», а що саме природніше,
 * невідомо. Мовчазна зміна чужого тексту — саме те, чого продукт
 * обіцяє не робити.
 *
 * @returns {{corrections:Array, improved:string, dropped:number}}
 */
export function dropEmptyCorrections(corrections = [], improved = '', groups = EQUIVALENT_GROUPS) {
  const kept = [];
  let text = String(improved == null ? '' : improved);
  let dropped = 0;

  for (const c of corrections) {
    if (!c) continue;
    if (emptySwapReason(c.before, c.after, groups)) {
      text = revertSwap(text, c.before, c.after);
      dropped += 1;
      continue;
    }
    kept.push(c);
  }
  return { corrections: kept, improved: text, dropped };
}
