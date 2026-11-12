// Захист сенсу: правка не сміє змінити те, що людина сказала.
//
// ЖИВИЙ ВИПАДОК, через який цей файл існує (аудит 12.11.2026, відтворено
// на HEAD). Модель повернула:
//
//     "I do not want this job."  →  "I want this job."
//     причина: «так звучить природніше»
//
// Воно пройшло `parseAnalysis` і `filterAiOutput` без жодного заперечення,
// бо перевірялася структура JSON, а не зміст. Людина рівня A1 побачила б
// осмислену заміну з поясненням і повірила б їй — і винесла б із нашого
// застосунку протилежне тому, що хотіла сказати. Це найгірший можливий
// клас помилки тут: він ламає головне правило продукту («AI не має права
// змінювати зміст відповіді користувача») і робить це переконливо.
//
// ЧОГО ЦЕЙ ФАЙЛ НЕ РОБИТЬ, і про це треба казати прямо: він НЕ гарантує
// збереження сенсу. Це набір дешевих перевірок на найчастіші й найгрубіші
// спотворення. Модель усе одно може змінити зміст способом, якого тут
// немає. Тому мета не «довести, що правка безпечна», а «впіймати очевидно
// небезпечну й відмовитися її показувати».
//
// ЗВІДСИ ГОЛОВНЕ ПРАВИЛО: за будь-якого сумніву показуємо ОРИГІНАЛ, а не
// сумнівну правку. Хибне спрацювання коштує одну непоказану правку.
// Пропуск коштує довіру до всіх інших.

/** Заперечення. Втрата або поява будь-якого з них перевертає зміст. */
const NEGATIONS = [
  'not', 'no', 'never', 'none', 'nothing', 'nobody', 'noone', 'nowhere',
  'neither', 'nor', 'without', 'hardly', 'barely', 'scarcely', 'cannot',
];

/** Слова, що позначають минуле. Список явний — вгадувати -ed надто шумно. */
const PAST = [
  'was', 'were', 'did', 'had', 'went', 'came', 'saw', 'said', 'told',
  'got', 'made', 'took', 'gave', 'felt', 'thought', 'knew', 'ago',
  'yesterday', 'used',
];

/** Слова, що позначають майбутнє. */
const FUTURE = ['will', 'shall', 'gonna', 'tomorrow'];

/** Займенники за особами. Зміна особи — це зміна того, про кого мова. */
const FIRST = ['i', 'me', 'my', 'mine', 'myself', 'we', 'us', 'our', 'ours'];
const SECOND = ['you', 'your', 'yours', 'yourself'];

const APOS = /[’']/g;

/** Числа словами — такі самі факти, як цифри. */
// «one» свідомо ВІДСУТНЄ: воно частіше службове, ніж числове («no one»,
// «one minute» як «хвилинку»), і через нього запобіжник викидав законну
// правку «one minute» → «for a minute». Втрати в захисті немає: підміна
// «one» на «two» однаково видно по появі «two».
const NUMBER_WORDS = new Set([
  'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen', 'twenty', 'thirty', 'forty',
  'fifty', 'sixty', 'seventy', 'eighty', 'ninety', 'hundred', 'thousand',
  'million', 'first', 'second', 'third', 'fourth', 'fifth', 'half',
]);

/** Слова тексту в нижньому регістрі; скорочення розкриваються в маркери. */
export function words(text) {
  return String(text == null ? '' : text)
    .replace(APOS, "'")
    .toLowerCase()
    // Займенникові скорочення розкриваються, інакше «i'm» — це один
    // невідомий токен, і перша особа «зникає» на рівному місці. Саме на
    // цьому запобіжник спершу викинув законну правку «I thankful» →
    // «I'm thankful».
    .replace(/\b(i|you|we|they|he|she|it)'ve\b/g, '$1 have')
    .replace(/\b(i|you|we|they|he|she|it)'ll\b/g, '$1 will')
    .replace(/\b(i|you|we|they|he|she|it)'d\b/g, '$1 would')
    .replace(/\b(you|we|they)'re\b/g, '$1 are')
    .replace(/\bi'm\b/g, 'i am')
    // Заперечення БЕЗ апострофа — звичайна помилка рівня A1, і саме її
    // застосунок виправляє: «didnt said» → «didn't say». Без цього рядка
    // запобіжник бачив би тут появу заперечення й викидав правильну правку.
    .replace(/\bcant\b/g, 'can not')
    .replace(/\bwont\b/g, 'will not')
    .replace(/\baint\b/g, 'is not')
    .replace(/\b(did|does|do|is|are|was|were|has|have|had|could|would|should|must|need)nt\b/g, '$1 not')
    // n't — те саме заперечення, тільки приклеєне: don't, isn't, won't.
    .replace(/n't\b/g, " not")
    // won't і can't ховають заперечення всередині слова.
    .replace(/\bwon\b/g, 'will')
    .replace(/\bcan not\b/g, 'cannot')
    .match(/[a-z']+/g) || [];
}

const countFrom = (list) => (text) => {
  const set = new Set(list);
  return words(text).filter(w => set.has(w)).length;
};

export const negationCount = countFrom(NEGATIONS);
export const pastCount = countFrom(PAST);
export const futureCount = countFrom(FUTURE);
export const firstPersonCount = countFrom(FIRST);
export const secondPersonCount = countFrom(SECOND);

/**
 * Подвійне заперечення — єдиний законний випадок, коли заперечень
 * законно меншає: «I don't know nothing» → «I don't know anything».
 * Без цього винятку ми відкидали б правильну правку.
 */
const DOUBLE_NEG = /\b(?:do not|does not|did not|dont|doesnt|didnt|cannot|can not|is not|are not|was not|were not|have not|has not|won't|will not)\b[^.?!]{0,40}?\b(?:nothing|nobody|noone|no one|never|nowhere|none)\b/;

export function hasDoubleNegative(text) {
  const t = String(text == null ? '' : text).replace(APOS, "'").toLowerCase().replace(/n't\b/g, ' not');
  return DOUBLE_NEG.test(t);
}

/**
 * Імена й числа: те, що не можна ні загубити, ні вигадати.
 * Слово на початку речення пишеться з великої просто за правилом, тому
 * перед збором таких слів перша літера кожного речення знижується.
 * «I» виключене — це займенник, а не ім'я.
 */
export function namesAndNumbers(text) {
  const raw = String(text == null ? '' : text);
  const lowered = raw
    .replace(/(^|[.?!]\s+)([A-Z])/g, (m, p, c) => p + c.toLowerCase())
    // «I'm», «I've» — це займенник зі скороченням, а не імʼя. Без цього
    // рядка кожне «I'm» читалося б як нова власна назва, і запобіжник
    // валив законну правку «Honestly I jealous» → «Honestly I'm jealous».
    .replace(/\bI['’](?:m|ve|ll|d|s|re)\b/g, 'I');
  const out = new Set();
  for (const m of lowered.match(/\b[A-Z][a-zA-Z'’-]*/g) || []) {
    if (m !== 'I') out.add(m.replace(APOS, "'"));
  }
  for (const n of raw.match(/\d+/g) || []) out.add(n);
  // Числа словами. «I waited two hours» → «three hours» міняє факт так
  // само, як підміна цифри, і першу версію перевірки це пропускало.
  for (const w of words(raw)) if (NUMBER_WORDS.has(w)) out.add(w);
  return out;
}

const diff = (a, b) => [...a].filter(x => !b.has(x));

/**
 * Чим правка «before → after» ризикує змінити зміст.
 * Повертає масив кодів; порожній масив означає «грубих спотворень не видно»,
 * а НЕ «сенс гарантовано збережено».
 */
export function meaningRisks(before, after) {
  const risks = [];
  const b = String(before == null ? '' : before);
  const a = String(after == null ? '' : after);
  if (!b.trim() || !a.trim()) return risks;

  // 1. Заперечення. Саме це пропустили на живому випадку.
  const nb = negationCount(b), na = negationCount(a);
  if (nb !== na) {
    const legitDouble = nb === 2 && na === 1 && hasDoubleNegative(b);
    if (!legitDouble) risks.push({ code: 'negation', why: `заперечень було ${nb}, стало ${na}` });
  }

  // 2. Особа. Хто саме це робить — не мовна дрібниця.
  if (firstPersonCount(b) > 0 && firstPersonCount(a) === 0) {
    risks.push({ code: 'person_lost', why: 'зникла перша особа' });
  }
  if (secondPersonCount(b) === 0 && secondPersonCount(a) > 0) {
    risks.push({ code: 'person_added', why: 'зʼявилося звертання до когось' });
  }

  // 3. Імена й числа. Ні вигадувати, ні губити.
  const nsB = namesAndNumbers(b), nsA = namesAndNumbers(a);
  if (diff(nsB, nsA).length) risks.push({ code: 'entity_lost', why: 'зникло імʼя або число: ' + diff(nsB, nsA).join(', ') });
  if (diff(nsA, nsB).length) risks.push({ code: 'entity_added', why: 'додалося імʼя або число: ' + diff(nsA, nsB).join(', ') });

  return risks;
}

/**
 * Ризики на рівні ВСЬОГО тексту. Сюди винесено час — і це не дрібниця
 * реалізації, а виправлення власної помилки.
 *
 * Перший варіант перевіряв час по фрагменту правки й рахував маркери.
 * Він валив найчастішу законну правку в застосунку: «Yesterday I go to
 * work» → «Yesterday I went to work». У фрагменті «I go» → «I went»
 * минулий час справді зʼявляється — але в реченні він БУВ з самого
 * початку, у слові «yesterday». Саме цього людину й учать на четвертому
 * дні, тож запобіжник викидав би правильну правку.
 *
 * Тому час міряється по цілому тексту і за НАЯВНІСТЮ, а не кількістю:
 * «текст без жодної ознаки минулого став текстом про минуле» — ось що
 * справді міняє зміст. Рівно це сталося з «I do it because…» → «I did
 * it», яке вже ламало сьомий день маршруту про справу.
 */
export function textRisks(original, improved) {
  const risks = meaningRisks(original, improved);
  const o = String(original == null ? '' : original);
  const im = String(improved == null ? '' : improved);

  // ЧАС ПЕРЕВІРЯЄТЬСЯ ВУЗЬКО, І ЦЕ ОБҐРУНТОВАНА ПОСТУПКА.
  //
  // Перший варіант ловив будь-яку появу минулого часу — і викидав
  // половину розбору на четвертому й сьомому днях, де навчити говорити
  // про минуле і Є змістом дня. «I say one small thing out loud on first
  // day and it feel strange» → «I said… it felt strange» це не
  // спотворення, а рівно те, по що людина прийшла.
  //
  // Лишилися дві перевірки, які законною правкою бути не можуть:
  //  — текст ПЕРЕСТАВ бути про минуле (ознаки були й зникли);
  //  — зникло або додалося майбутнє: «I will call them» → «I called
  //    them» це вже інша обіцянка, а не та сама думка.
  // Додавання минулого до тексту без майбутнього дозволяємо свідомо.
  if (pastCount(o) > 0 && pastCount(im) === 0) {
    risks.push({ code: 'tense_past', why: 'текст перестав бути про минуле' });
  }
  if ((futureCount(o) > 0) !== (futureCount(im) > 0)) {
    risks.push({ code: 'tense_future', why: 'змінилася ознака майбутнього часу' });
  }
  if (tooMuchRewritten(o, im)) {
    risks.push({ code: 'rewritten', why: 'від оригіналу лишилося надто мало слів' });
  }
  return risks;
}

/**
 * Службові слова. Їх правка додає законно: «I not know» → «I don't know»
 * приносить «do», «it out from» → «it's out of» приносить «of».
 */
const FUNCTION_WORDS = new Set([
  'a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'for', 'with', 'from',
  'by', 'about', 'into', 'over', 'after', 'before', 'between', 'out', 'up',
  'down', 'off', 'as', 'than', 'then', 'so', 'and', 'or', 'but', 'if',
  'because', 'that', 'this', 'these', 'those', 'there', 'here', 'when',
  'while', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being',
  'do', 'does', 'did', 'have', 'has', 'had', 'will', 'would', 'can',
  'could', 'should', 'may', 'might', 'must', 'not', 'no', 'it', 'its',
  'i', 'me', 'my', 'we', 'us', 'our', 'you', 'your', 'he', 'him', 'his',
  'she', 'her', 'they', 'them', 'their', 'one', 'some', 'any', 'all',
  'more', 'most', 'very', 'just', 'now', 'still', 'too', 'own', 's', 't',
]);

/**
 * Неправильні дієслова й нерегулярні множини зводяться до початкової
 * форми. Без цієї таблиці перевірка на вигадані слова ламається об те,
 * заради чого застосунок існує: «say» → «said» виглядало б як поява
 * нового слова, хоча це та сама думка в правильній формі.
 */
const LEMMA = {
  said: 'say', says: 'say', sent: 'send', went: 'go', goes: 'go', gone: 'go',
  knew: 'know', known: 'know', knows: 'know', thought: 'think', felt: 'feel',
  told: 'tell', tells: 'tell', took: 'take', taken: 'take', gave: 'give',
  given: 'give', made: 'make', makes: 'make', got: 'get', gotten: 'get',
  came: 'come', comes: 'come', saw: 'see', seen: 'see', sees: 'see',
  found: 'find', left: 'leave', kept: 'keep', held: 'hold', heard: 'hear',
  met: 'meet', paid: 'pay', put: 'put', read: 'read', ran: 'run',
  sat: 'sit', spoke: 'speak', spoken: 'speak', stood: 'stand',
  understood: 'understand', wrote: 'write', written: 'write', lost: 'lose',
  began: 'begin', brought: 'bring', bought: 'buy', built: 'build',
  chose: 'choose', drove: 'drive', ate: 'eat', eaten: 'eat', fell: 'fall',
  forgot: 'forget', forgotten: 'forget', grew: 'grow', slept: 'sleep',
  spent: 'spend', taught: 'teach', woke: 'wake', wore: 'wear', won: 'win',
  children: 'child', people: 'person', men: 'man', women: 'woman',
  feet: 'foot', lives: 'life', wives: 'wife',
};

/** Початкова форма слова — грубо, але достатньо для порівняння наборів. */
export function lemma(word) {
  let w = String(word || '').toLowerCase().replace(/'s$/, '');
  if (LEMMA[w]) return LEMMA[w];
  if (/ies$/.test(w) && w.length > 4) return w.slice(0, -3) + 'y';
  if (/ing$/.test(w) && w.length > 5) {
    const base = w.slice(0, -3);
    // «stopping» → «stop»: подвоєна приголосна в кінці основи.
    if (/([bdgklmnprt])\1$/.test(base)) return base.slice(0, -1);
    return base;
  }
  if (/ed$/.test(w) && w.length > 4) {
    const base = w.slice(0, -2);
    if (/([bdgklmnprt])\1$/.test(base)) return base.slice(0, -1);
    return base;
  }
  if (/(ches|shes|sses|xes)$/.test(w)) return w.slice(0, -2);
  if (/s$/.test(w) && !/ss$/.test(w) && w.length > 3) return w.slice(0, -1);
  return w;
}

/**
 * Змістовні слова, яких в оригіналі не було.
 *
 * УВАГА: це СИГНАЛ ДЛЯ ЛОГУ, а НЕ підстава відмовити. І ось чому.
 *
 * Спершу я зробив її підставою для відкату — і прогін по 72 справжніх
 * розборах викинув 16 із них. Серед викинутих: «very miss» → «really
 * miss», «nobody say me» → «nobody told me», «compare me with» →
 * «compare myself to». Це законні правки; заміна слова і Є частиною
 * роботи застосунку. Відрізнити законну заміну від вигаданого змісту
 * без розуміння сенсу неможливо, а запобіжник, який викидає кожну
 * четверту правильну правку, шкідливіший за дірку, яку він затикає.
 *
 * ЩО ЗВІДСИ ВИПЛИВАЄ — і це треба казати власникові прямо: заміна на
 * кшталт «I feel tired» → «I feel great» НЕ буде впіймана. Граматика
 * ціла, заперечень немає, імена на місці — а сказано інше. Проти цього
 * допоможе лише окрема семантична перевірка другою моделлю, і доти
 * обіцяти збереження сенсу не можна.
 */
export function newContentWords(original, improved) {
  const src = new Set(words(original).map(lemma));
  const out = [];
  for (const w of words(improved)) {
    if (w.length < 3 || FUNCTION_WORDS.has(w)) continue;
    const l = lemma(w);
    if (src.has(l) || src.has(w) || FUNCTION_WORDS.has(l)) continue;
    out.push(w);
  }
  return [...new Set(out)];
}

/** Чи переписано текст так, що від нього майже нічого не лишилося. */
export function tooMuchRewritten(original, improved, keepRatio = 0.5) {
  const o = words(original), im = new Set(words(improved));
  if (o.length < 4) return false;
  const kept = o.filter(w => im.has(w)).length;
  return kept / o.length < keepRatio;
}

/**
 * Проганяє розбір через захист сенсу.
 *
 * Порядок навмисний. Спершу по одній правці: ризикована викидається, і її
 * слід відкочується в improved — так добра частина розбору виживає. Аж
 * потім перевіряється те, що лишилося, цілком: якщо improved усе одно
 * розходиться з оригіналом, показувати нема чого й ми повертаємо оригінал.
 *
 * ПРО `fellBack`. Він означає «людині показано не розбір, а її власні
 * слова» — і це стосується ОБОХ випадків: і повного відкату, і того,
 * коли викинули окрему правку. Спершу прапорець стояв тільки на повному
 * відкаті, і тест це зловив: якщо єдина правка виявилася підміною, її
 * викидали, текст тихо ставав оригіналом, а екран казав «розбір не
 * знайшов, що виправити». Тобто ми промовчали б про те, що спіймали
 * спотворення, — рівно та брехня, якої продукт собі не дозволяє.
 *
 * @returns {{corrections:Array, improved:string, dropped:number,
 *            fellBack:boolean, risks:Array}}
 */
export function guardAnalysis({ transcript, improved, corrections = [], revert }) {
  const original = String(transcript == null ? '' : transcript);
  let text = String(improved == null ? '' : improved);
  const kept = [];
  const risks = [];
  let dropped = 0;

  for (const c of corrections) {
    if (!c) continue;
    const r = meaningRisks(c.before, c.after);
    if (r.length) {
      risks.push({ where: 'correction', before: c.before, after: c.after, codes: r.map(x => x.code) });
      if (typeof revert === 'function') text = revert(text, c.before, c.after);
      dropped += 1;
      continue;
    }
    kept.push(c);
  }

  const whole = textRisks(original, text);
  if (whole.length) {
    risks.push({ where: 'improved', codes: whole.map(x => x.code) });
    // БЕЗПЕЧНА ВІДМОВА. Не «найкраще, що вдалося врятувати», а саме те,
    // що людина сказала. Показати половину сумнівної правки означало б
    // ту саму брехню, тільки тихішу.
    return { corrections: [], improved: original, dropped: corrections.length, fellBack: true, risks };
  }

  return { corrections: kept, improved: text, dropped, fellBack: dropped > 0, risks };
}
