// «Склади речення» — слова врозкид, треба поставити в правильному порядку.
//
// НАВІЩО САМЕ ЦЕ, А НЕ БУКВИ В СЛОВІ. Для українця бар'єр не в тому, щоб
// написати t-a-b-l-e. Бар'єр у тому, що в голові речення збирається
// українським порядком: «я про роботу хвилююся». Англійська так не
// говорить. Тому ми складаємо слова в речення, а не букви в слово.
//
// ЗВІДКИ БЕРЕТЬСЯ МАТЕРІАЛ. Тільки з того, що людина вже проходила:
// приклад до конструкції, написаний редактором-людиною. Нічого нового
// не вигадується, нових слів не з'являється.
//
// ЧОГО ТУТ НЕМАЄ І НЕ БУДЕ. Балів, таймера, рівнів і «спробуй швидше».
// Гратися можна зі словами. З відповіддю людини про її страх — ні.
//
// Модуль чистий: ні DOM, ні сховища.

/** Речення на слова. Розділові знаки лишаються при слові: «job.» */
export function tokenize(sentence) {
  return String(sentence || '').trim().split(/\s+/).filter(Boolean);
}

/**
 * Перемішує так, щоб порядок ГАРАНТОВАНО відрізнявся від правильного.
 *
 * Без цієї гарантії гра час від часу показувала б уже складене речення,
 * і людина натискала б «готово», нічого не зробивши. Для речення з
 * одного слова відрізнятися нема від чого — повертаємо як є.
 */
export function scramble(tokens, seed = 0) {
  const a = tokens.slice();
  if (a.length < 2) return a;
  let s = Math.trunc(seed) || 1;
  const rnd = () => {
    // Детермінований генератор: та сама колода при тому самому seed.
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  for (let round = 0; round < 12; round++) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (a.some((w, i) => w !== tokens[i])) return a;
  }
  // Усі слова однакові — перемішувати нічого.
  return a;
}

/** Чи складене речення збігається з правильним. Порівнюємо послідовність. */
export function isCorrect(placed, tokens) {
  if (!Array.isArray(placed) || placed.length !== tokens.length) return false;
  return placed.every((w, i) => w === tokens[i]);
}

/**
 * Перша позиція, де порядок розійшовся з правильним.
 * Повертає -1, якщо розбіжності немає.
 */
export function firstWrong(placed, tokens) {
  for (let i = 0; i < placed.length; i++) if (placed[i] !== tokens[i]) return i;
  return -1;
}

/** Речення, які годяться для гри: не однослівні й не абзац. */
export const MIN_WORDS = 4;
export const MAX_WORDS = 10;

/**
 * Чи годиться приклад для гри.
 *
 * Крім довжини, тут є умова, яку видно тільки на екрані: приклад має
 * бути ОДНИМ реченням. «That's the whole sentence. That's it. I'm
 * scared.» — це три речення і вісім фішок, половина з яких однакові.
 * Складати таке не цікаво, а неможливо.
 */
export function playable(word) {
  if (!word || !word.example) return false;
  const text = String(word.example).trim();
  const n = tokenize(text).length;
  if (n < MIN_WORDS || n > MAX_WORDS) return false;
  // Крапка, знак питання чи оклику дозволені лише в самому кінці.
  return !/[.!?](?!$)/.test(text.replace(/\.\.\.$/, '.'));
}

/**
 * Колода речень. Спершу ті конструкції, які людина вже вживала сама:
 * складати своє корисніше, ніж чуже.
 */
export function buildDeck(words, size = 5, seed = 0) {
  const ok = (Array.isArray(words) ? words : []).filter(playable);
  if (!ok.length) return [];
  const rotate = (arr) => {
    if (!arr.length) return arr;
    const s = ((Math.trunc(seed) % arr.length) + arr.length) % arr.length;
    return arr.slice(s).concat(arr.slice(0, s));
  };
  const pool = rotate(ok.filter(w => w.used)).concat(rotate(ok.filter(w => !w.used)));
  return pool.slice(0, Math.max(0, size)).map((w, i) => ({
    ...w,
    tokens: tokenize(w.example),
    mixed: scramble(tokenize(w.example), seed + i * 7 + 1),
  }));
}
