// Українське відмінювання за числом.
//
// Дрібниця, яку видно одразу. «Ще 7 теми» і «3 конструкцій» —
// рядки, які з'явилися не від недбалості, а від того, що тем було
// три, і форма випадково збігалася. Щойно тем стало вісім, рядок
// зламався. Тому форма рахується, а не вгадується.

/**
 * @param {number} n
 * @param {string} one   1 тема
 * @param {string} few   2 теми
 * @param {string} many  5 тем
 */
export function plural(n, one, few, many) {
  const a = Math.abs(Math.trunc(Number(n) || 0)) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return few;
  return many;
}

/** Число разом із формою: «7 тем». */
export function countOf(n, one, few, many) {
  return `${n} ${plural(n, one, few, many)}`;
}
