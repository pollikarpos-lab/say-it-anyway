// Який голос читає англійською.
//
// 01.12.2026 тестувальниця сказала, що диктор «говорить у ніс», хоча на
// іншому телефоні той самий урок звучав нормально. Причина була не в
// налаштуваннях людини: застосунок брав ПЕРШУ-ЛІПШУ англійську з
// системного списку, а в iOS і macOS перед нормальними голосами стоять
// старі жартівливі — Bahh, Zarvox, Trinoids.
//
// Голос — це еталон, за яким людина повторює. Випадковий голос псує
// головну вправу продукту, тож вибір тепер явний.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseVoice } from '../src/providers/mock.js';

const v = (name, lang = 'en-US') => ({ name, lang });

test('жартівливий голос не береться навіть якщо він перший', () => {
  // Саме такий порядок віддає iPhone: спершу novelty, далі нормальні.
  const iphone = [v('Bahh'), v('Trinoids'), v('Zarvox'), v('Samantha'), v('Daniel', 'en-GB')];
  assert.equal(chooseVoice(iphone).name, 'Samantha');
});

test('коли нормальних голосів немає, краще віддати вибір системі', () => {
  // null означає «не нав'язуй голос». Системний за замовчуванням майже
  // завжди кращий за Zarvox, а от Zarvox гіршого за себе не має.
  assert.equal(chooseVoice([v('Bahh'), v('Zarvox'), v('Fred')]), null);
  assert.equal(chooseVoice([]), null);
  assert.equal(chooseVoice(null), null);
  assert.equal(chooseVoice([{}, { name: 'Samantha' }]), null, 'без мови голос не беремо');
});

test('покращений голос має перевагу над звичайним', () => {
  const list = [v('Samantha'), v('Ava (Enhanced)'), v('Karen')];
  assert.equal(chooseVoice(list).name, 'Ava (Enhanced)');
  assert.equal(chooseVoice([v('Samantha'), v('Nicky (Premium)')]).name, 'Nicky (Premium)');
});

test('американський голос перед британським, якщо є обидва', () => {
  const list = [v('Daniel', 'en-GB'), v('Samantha', 'en-US')];
  assert.equal(chooseVoice(list).name, 'Samantha');
  // А якщо американського немає — британський краще за мовчання.
  assert.equal(chooseVoice([v('Daniel', 'en-GB'), v('Moira', 'en-IE')]).name, 'Daniel');
});

test('неанглійські голоси не беруться ніколи', () => {
  const list = [v('Milena', 'ru-RU'), v('Lesya', 'uk-UA'), v('Samantha', 'en-US')];
  assert.equal(chooseVoice(list).name, 'Samantha');
  assert.equal(chooseVoice([v('Lesya', 'uk-UA')]), null, 'українським голосом англійську не читають');
});

test('у Chrome береться голос Google, а не Fred', () => {
  assert.equal(chooseVoice([v('Fred'), v('Google US English')]).name, 'Google US English');
});

test('невідомий, але не жартівливий голос кращий за нічого', () => {
  // Список переваг не може знати всіх голосів світу. Якщо голос просто
  // незнайомий — він усе одно кращий за системну випадковість.
  assert.equal(chooseVoice([v('Sonia'), v('Bahh')]).name, 'Sonia');
});
