import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

// Налаштування середовища — теж код, і ламається воно найтихіше.
//
// Історія у двох діях. Перша: rsync із контейнера затер на Маку
// `wrangler.jsonc` із прив'язкою до бази D1 — файл, якого в копії Claude
// не було. Тести зелені, збірка зелена, а наступний деплой відключив би
// аналітику, і це виявилося б тижнем пізніше по порожній воронці.
//
// Друга, гірша: після того випадку в інструкцію на Мак потрапив рядок
// «якщо git status показує wrangler.jsonc — зроби git checkout». Але
// прив'язка досі НЕ закомічена, тож у зміненому файлі лежить саме вона.
// Виконання тієї поради стерло б базу власними руками — інструкція,
// написана проти помилки, відтворювала б її точніше за саму помилку.
//
// Тому перевіряє не людина за списком, а цей файл.

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** JSONC → об'єкт. Прибираються лише рядки, що ЦІЛКОМ є коментарем. */
function readJsonc(relPath) {
  const raw = readFileSync(join(ROOT, relPath), 'utf8');
  const stripped = raw
    .split('\n')
    .filter(line => !line.trim().startsWith('//'))
    .join('\n');
  return JSON.parse(stripped);
}

test('wrangler.jsonc — валідний JSONC', () => {
  const cfg = readJsonc('wrangler.jsonc');
  assert.equal(cfg.name, 'say-it-anyway');
  assert.equal(cfg.main, 'worker/index.js');
});

test('прив\'язка до бази D1 на місці й зветься саме DB', () => {
  const cfg = readJsonc('wrangler.jsonc');
  const dbs = cfg.d1_databases;
  assert.ok(Array.isArray(dbs) && dbs.length > 0,
    'd1_databases зник — аналітика відключиться мовчки при наступному деплої');

  const db = dbs.find(d => d.binding === 'DB');
  assert.ok(db, 'воркер читає env.DB — прив\'язка мусить зватися саме DB');
  assert.equal(db.database_name, 'say-it-anyway');
  assert.match(String(db.database_id), /^[0-9a-f-]{36}$/,
    'database_id не схожий на справжній — перевір, чи його не затерли');
});

test('статичні файли роздаються з dist через прив\'язку ASSETS', () => {
  const cfg = readJsonc('wrangler.jsonc');
  assert.equal(cfg.assets?.binding, 'ASSETS',
    'воркер кличе env.ASSETS.fetch — без цієї прив\'язки сайт віддає 500 на кожен запит');
  assert.equal(cfg.assets?.directory, './dist');
});

test('логи увімкнені — без них причину збою не знайти', () => {
  const cfg = readJsonc('wrangler.jsonc');
  assert.equal(cfg.observability?.enabled, true);
});

test('у конфігу немає ключів — вони живуть у сховищі секретів', () => {
  const raw = readFileSync(join(ROOT, 'wrangler.jsonc'), 'utf8');
  assert.equal(/sk-[A-Za-z0-9_-]{16,}/.test(raw), false,
    'у wrangler.jsonc лежить щось схоже на ключ OpenAI — файл іде в git');
  const cfg = readJsonc('wrangler.jsonc');
  const vars = cfg.vars || {};
  for (const [k, v] of Object.entries(vars)) {
    assert.equal(/KEY|SECRET|TOKEN/i.test(k), false, `змінна ${k} схожа на секрет`);
    assert.equal(/sk-/.test(String(v)), false, `значення ${k} схоже на ключ`);
  }
});
