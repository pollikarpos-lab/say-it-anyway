// A7 — одна версія на всю збірку, і та сама збірка з того самого коміту.
//
// Перевіряється три речі:
//   1) dist відтворюється побайтово — той самий код дає той самий файл;
//   2) версія проштампована всюди однаково (sw.js, version.json, config.js);
//   3) порівняння версій каже правду, зокрема «не знаю», коли не знає.

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { buildLabel, isDirty, compareBuilds, fetchLiveBuild } from '../src/lib/build.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

function walk(dir, base = dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, base, out);
    else out.push(relative(base, p).split('\\').join('/'));
  }
  return out;
}

const sha256 = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');

// Збірка запускається в тимчасовий каталог, а не в dist проєкту: тест не
// має права зачіпати те, що людина зараз дивиться в браузері.
function build(dest) {
  execFileSync(process.execPath, [join(ROOT, 'scripts', 'build.mjs')],
    { cwd: ROOT, env: { ...process.env, SIA_DIST: dest }, stdio: 'ignore' });
}

test('дві збірки з того самого коду збігаються побайтово', () => {
  const a = mkdtempSync(join(tmpdir(), 'sia-build-a-'));
  const b = mkdtempSync(join(tmpdir(), 'sia-build-b-'));
  try {
    build(a); build(b);
    const fa = walk(a), fb = walk(b);
    assert.deepEqual(fa, fb, 'різний набір файлів');
    const diff = fa.filter(f => sha256(join(a, f)) !== sha256(join(b, f)));
    // Саме тут ловиться Date.now() у штампі: до A7 sw.js відрізнявся
    // щоразу, тож «та сама версія» нічого не означала.
    assert.deepEqual(diff, [], 'збірка не відтворюється: ' + diff.join(', '));
  } finally {
    rmSync(a, { recursive: true, force: true });
    rmSync(b, { recursive: true, force: true });
  }
});

test('версія однакова в version.json, sw.js і config.js', () => {
  const d = mkdtempSync(join(tmpdir(), 'sia-build-v-'));
  try {
    build(d);
    const v = JSON.parse(readFileSync(join(d, 'version.json'), 'utf8'));
    assert.ok(v.version && v.sha && v.stamp, JSON.stringify(v));
    assert.equal(v.stamp.startsWith(v.version + '+'), true, v.stamp);

    const sw = readFileSync(join(d, 'sw.js'), 'utf8');
    assert.ok(sw.includes(`const CACHE = 'sia-${v.stamp}';`),
      'ім\u2019я кешу не збігається з version.json');
    assert.ok(!/Date\.now\(\)/.test(sw.match(/const CACHE = '[^']*';/)[0]), 'у штампі час');

    const cfg = readFileSync(join(d, 'config.js'), 'utf8');
    assert.ok(cfg.includes(JSON.stringify(v.stamp)), 'config.js не несе версії');

    // Версія в package.json — те саме число, що показує застосунок.
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
    assert.equal(v.version, pkg.version);
  } finally {
    rmSync(d, { recursive: true, force: true });
  }
});

test('підпис версії не бреше, коли збірки немає', () => {
  assert.equal(buildLabel({}), 'версія з коду, без збірки');
  assert.equal(buildLabel({ version: '0.15.0', sha: 'abc1234567' }), 'v0.15.0 · abc1234567');
  assert.equal(isDirty({ sha: 'abc1234567+dirty' }), true);
  assert.equal(isDirty({ sha: 'abc1234567' }), false);
});

test('порівняння версій каже «не знаю», коли не знає', () => {
  // Найважливіший із трьох випадків: мовчазне «все гаразд» тут означало
  // б, що людина зі старою оболонкою вважає себе оновленою.
  assert.equal(compareBuilds({ stamp: 'x' }, null), 'unknown');
  assert.equal(compareBuilds({}, { stamp: 'x' }), 'unknown');
  assert.equal(compareBuilds({ stamp: 'x' }, { stamp: 'x' }), 'same');
  assert.equal(compareBuilds({ stamp: 'x' }, { stamp: 'y' }), 'stale');
});

test('читання version.json не падає ні на чому', async () => {
  const ok = await fetchLiveBuild(async () => ({ ok: true, json: async () => ({ stamp: 's', version: '1' }) }));
  assert.equal(ok.stamp, 's');
  assert.equal(await fetchLiveBuild(async () => ({ ok: false })), null);
  assert.equal(await fetchLiveBuild(async () => { throw new Error('offline'); }), null);
  assert.equal(await fetchLiveBuild(async () => ({ ok: true, json: async () => ('не json') })), null);
  assert.equal(await fetchLiveBuild(null, './version.json'), null);
});
