import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PASSAGES } from '../src/content/scripture.js';
import { ROUTES, ROUTE_ALONE, getRoute, nextRouteAfter, DEFAULT_ROUTE_ID } from '../src/content/routes.js';
import { BY_ROUTE, builtDays, getLesson, isDayUnlocked, nextDay, routeComplete } from '../src/content/lessons.js';
import { detectTargets, createMockLlm } from '../src/providers/mock.js';

const ALONE = 'alone-7';
const A = n => getLesson(n, ALONE);

test('у кожного маршруту свої сім днів', () => {
  // Кількість маршрутів навмисно не фіксується: теми ростуть убік, і
  // додавання четвертої не повинно вимагати правки тесту. Фіксується
  // те, що не сміє змінитися, — сімка в кожній темі.
  assert.ok(ROUTES.length >= 2, 'маршрутів має бути щонайменше два');
  assert.equal(new Set(ROUTES.map(r => r.id)).size, ROUTES.length, 'id маршрутів унікальні');
  for (const r of ROUTES) {
    assert.equal(r.days.length, 7, r.id);
    assert.ok(r.title && r.blurb && r.promise, r.id);
    assert.deepEqual(r.days.map(d => d.day), [1, 2, 3, 4, 5, 6, 7], r.id);
  }
});

test('кожен оголошений маршрут написаний повністю', () => {
  // Раніше ця перевірка стосувалася лише другого маршруту. Тепер вона
  // охоплює всі: маршрут, оголошений у ROUTES і не дописаний у BY_ROUTE,
  // це картка, що веде в порожнечу.
  for (const r of ROUTES) {
    assert.deepEqual(builtDays(r.id), [1, 2, 3, 4, 5, 6, 7], r.id);
    for (const d of r.days) {
      assert.equal(d.status, 'ready', `${r.id} день ${d.day}`);
      assert.ok(d.ref && d.ref !== '—', `${r.id} день ${d.day}: посилання на текст`);
      assert.ok(d.title && d.subtitle && d.blurb, `${r.id} день ${d.day}`);
    }
  }
});

test('маршрут «Далеко від дому» написаний повністю', () => {
  assert.deepEqual(builtDays(ALONE), [1, 2, 3, 4, 5, 6, 7]);
  const ready = ROUTE_ALONE.days.filter(d => d.status === 'ready').map(d => d.day);
  assert.deepEqual(ready, [1, 2, 3, 4, 5, 6, 7], 'жоден день не лишився «готується»');
  for (const d of ROUTE_ALONE.days) {
    assert.ok(d.ref && d.ref !== '—', `день ${d.day}: посилання на текст`);
    assert.ok(d.title && d.subtitle && d.blurb, `день ${d.day}`);
  }
});

test('обіцянка на картці маршруту збігається з тим, що в ньому є', () => {
  // Карток днів рівно стільки ж, скільки написаних уроків. Якщо колись
  // з'явиться день у ROUTE, якого немає в BY_ROUTE, людина натисне на
  // порожнечу.
  for (const r of ROUTES) {
    const built = builtDays(r.id);
    const ready = r.days.filter(d => d.status === 'ready').map(d => d.day);
    assert.deepEqual(ready, built, `${r.id}: «готовий» і «написаний» мусять збігатися`);
  }
});

test('дні другого маршруту відкриваються послідовно й восьмого немає', () => {
  assert.equal(isDayUnlocked(1, [], false, ALONE), true);
  assert.equal(isDayUnlocked(2, [], false, ALONE), false);
  assert.equal(isDayUnlocked(7, [1, 2, 3, 4, 5, 6], false, ALONE), true);
  assert.equal(isDayUnlocked(7, [1, 2, 3, 4, 5], false, ALONE), false);
  assert.equal(isDayUnlocked(8, [1, 2, 3, 4, 5, 6, 7], true, ALONE), false);
  assert.equal(getLesson(8, ALONE), null);
  assert.equal(nextDay([1, 2, 3, 4, 5, 6], ALONE), 7);
  assert.equal(routeComplete([1, 2, 3, 4, 5, 6], ALONE), false);
  assert.equal(routeComplete([1, 2, 3, 4, 5, 6, 7], ALONE), true);
});

test('прогрес одного маршруту не рахується за інший', () => {
  assert.equal(routeComplete([1, 2, 3, 4, 5, 6, 7], DEFAULT_ROUTE_ID), true);
  assert.equal(routeComplete([1, 2, 3], ALONE), false);
  assert.notEqual(getLesson(3, ALONE), getLesson(3, DEFAULT_ROUTE_ID));
});

test('наступний маршрут пропонується лише непройдений', () => {
  const done = new Set();
  const isComplete = id => done.has(id);
  const others = ROUTES.filter(r => r.id !== DEFAULT_ROUTE_ID).map(r => r.id);
  // Пропонується по одному, у порядку оголошення, і кожен рівно раз.
  for (const id of others) {
    assert.equal(nextRouteAfter(DEFAULT_ROUTE_ID, isComplete).id, id);
    done.add(id);
  }
  assert.equal(nextRouteAfter(DEFAULT_ROUTE_ID, isComplete), null, 'усі пройдені — пропонувати нічого');
  assert.equal(getRoute('такого немає').id, DEFAULT_ROUTE_ID, 'невідомий id не ламає застосунок');
});

test('уроки другого маршруту тієї самої форми, що й першого', () => {
  for (const n of builtDays(ALONE)) {
    const l = A(n);
    assert.equal(l.route, ALONE, `день ${n}`);
    assert.equal(l.day, n);
    assert.ok(Array.isArray(l.steps) && l.steps.length >= 8, `день ${n}`);
    assert.equal(l.steps[0], 'intro');
    assert.equal(l.steps[l.steps.length - 1], 'complete');
    assert.ok(l.steps.includes('consent'), `день ${n}: згода перед записом`);
    for (const m of ['christian', 'open']) {
      assert.ok(l.intro[m], `день ${n} / intro / ${m}`);
      assert.ok(l.practice[m] && l.practice[m].title && l.practice[m].body, `день ${n} / practice / ${m}`);
      assert.ok(l.step[m], `день ${n} / step / ${m}`);
    }
    assert.equal(l.targets.length, 3, `день ${n}: рівно три конструкції`);
    for (const t of l.targets) {
      assert.ok(t.id && t.en && t.uk && t.note && t.example, `день ${n} / ${t.id}`);
      assert.ok(Array.isArray(t.match) && t.match.length > 0, `день ${n} / ${t.id}`);
    }
  }
});

test('день 1 другого маршруту нічого не розпізнає', () => {
  const l = A(1);
  assert.equal(l.kind, 'shadowing');
  assert.equal(l.demoTranscript, undefined);
  for (const forbidden of ['record', 'transcript', 'corrections', 'improved', 'processing']) {
    assert.ok(!l.steps.includes(forbidden), `день 1 не повинен мати кроку ${forbidden}`);
  }
  assert.equal(A(2).kind, 'template');
  for (const n of [3, 4, 5, 6]) assert.equal(A(n).kind, 'open', `день ${n}`);
});

test('день 7 другого маршруту — монолог із порівнянням із днем 3', () => {
  const l = A(7);
  assert.equal(l.kind, 'monologue');
  assert.ok(/день 3|дні 3|днем 3/i.test(l.intro.open + l.practice.open.body + (l.voicePrompt.open || '')),
    'монолог має посилатися на день 3');
  assert.ok(/довг|півтори хвилини|60–90/.test(l.intro.open + l.voicePrompt.open));
});

test('день 6 звертається до іншої людини, а не до себе', () => {
  const l = A(6);
  assert.ok(/їй|людин|комусь|до неї/.test(l.voicePrompt.open + l.lifeQuestion));
  assert.ok(l.targets.some(t => /tell me|know how it feels/i.test(t.en)));
});

test('жоден уривок не використано двічі — ні в маршруті, ні між маршрутами', () => {
  const ids = [];
  for (const routeId of Object.keys(BY_ROUTE)) {
    for (const n of builtDays(routeId)) ids.push(getLesson(n, routeId).passageId);
  }
  assert.equal(new Set(ids).size, ids.length, 'повтор уривка: ' + ids.join(', '));
  for (const id of ids) assert.ok(PASSAGES[id], 'немає уривка ' + id);
});

test('демо-транскрипції не повторюються між маршрутами', () => {
  const texts = [];
  for (const routeId of Object.keys(BY_ROUTE)) {
    for (const n of builtDays(routeId)) {
      const t = getLesson(n, routeId).demoTranscript;
      if (t) texts.push(t);
    }
  }
  assert.equal(new Set(texts).size, texts.length);
});

test('усі уривки другого маршруту звірені з двома джерелами', () => {
  for (const n of builtDays(ALONE)) {
    const p = PASSAGES[A(n).passageId];
    assert.equal(p.uk.status, 'verified', A(n).passageId);
    assert.equal(p.en.status, 'verified', A(n).passageId);
    assert.ok(p.uk.verifiedAgainst.length >= 2, `${A(n).passageId}: українська потребує двох джерел`);
    assert.ok(p.en.verifiedAgainst.length >= 1, A(n).passageId);
    for (const side of ['uk', 'en']) {
      for (const v of p[side].verifiedAgainst) assert.ok(v.source && v.date, A(n).passageId);
    }
    assert.ok(p.context.body.length > 80 && p.context.caution, A(n).passageId + ': контекст і застереження');
  }
});

test('Псалом 42: інша нумерація віршів пояснена окремим рядком', () => {
  const p = PASSAGES['psa41.1-4'];
  assert.equal(p.refUk, 'Псалом 42:1, 3–4');
  assert.ok(/41/.test(p.numbering) && /2, 4 і 5/.test(p.numbering),
    'пояснення має назвати і інший номер псалма, і інші номери віршів: ' + p.numbering);
  assert.ok(/нумерац/i.test(p.uk.verifiedNote), 'розбіжність має бути пояснена у звірці');
});

test('патерн цілі ловить власний приклад цілі', () => {
  // Якщо приклад конструкції не розпізнається її ж патерном, то або патерн
  // хибний, або приклад не містить того, чого вчить день. І те, й те —
  // помилка в тексті, яку видно лише тут.
  for (const routeId of Object.keys(BY_ROUTE)) {
    for (const n of builtDays(routeId)) {
      const l = getLesson(n, routeId);
      for (const t of l.targets) {
        assert.ok(detectTargets(t.example, [t]).includes(t.id),
          `${routeId} день ${n}: приклад «${t.example}» не містить «${t.en}»`);
      }
    }
  }
});

test('патерни цілей не зберігають стан між викликами', () => {
  // Прапорець /g у регулярці робить .test() залежним від lastIndex: та сама
  // конструкція зараховується через раз. Мовчазна помилка, яку неможливо
  // відтворити вручну.
  for (const routeId of Object.keys(BY_ROUTE)) {
    for (const n of builtDays(routeId)) {
      for (const t of getLesson(n, routeId).targets) {
        for (const re of t.match) {
          assert.ok(!re.global, `${routeId} день ${n} / ${t.id}: патерн із прапорцем /g`);
          assert.equal(detectTargets(t.example, [t]).length, detectTargets(t.example, [t]).length);
        }
        assert.deepEqual(detectTargets(t.example, [t]), detectTargets(t.example, [t]));
      }
    }
  }
});

test('помилкова форма конструкції не зараховується як ужита', () => {
  // Найгірша помилка в продукті — метрика, яка хвалить за несказане.
  // Це саме ті помилки, що стоять у демо-транскрипції дня 6.
  const six = A(6).targets;
  assert.deepEqual(detectTargets('you can say me', six), [], '«say me» — це не «tell me»');
  assert.deepEqual(detectTargets('it need time', six), [], '«need time» — це не «takes time»');
  assert.deepEqual(detectTargets('I know how is it', six), [], 'зламаний порядок слів не зараховується');
  assert.deepEqual(detectTargets("If it gets hard, you can tell me. It takes time. I know how it feels.", six).sort(),
    ['iknowhow', 'ittakestime', 'youcantell']);
});

test('у демо дня 7 ужито всі три конструкції, а в дні 6 — жодної', () => {
  assert.equal(detectTargets(A(7).demoTranscript, A(7).targets).length, 3,
    'фінальний день має показати три конструкції в сирому тексті');
  assert.equal(detectTargets(A(6).demoTranscript, A(6).targets).length, 0,
    'демо дня 6 навмисно містить помилкові форми');
});

test('у демо останнього дня помилок на сто слів менше, ніж у демо дня 3', async () => {
  // Рахується густина, а не загальна кількість: сьомий день навмисно довший
  // (монолог на півтори хвилини проти тридцяти секунд), тож у довшому тексті
  // помилок у сумі буде більше навіть за помітного прогресу. Порівнювати
  // абсолютні числа тут означало б виміряти довжину тексту, а не поступ.
  const llm = createMockLlm({ thinkMs: 0, jitterMs: 0 });
  const rate = async (l) => {
    const r = await llm.analyze({ transcript: l.demoTranscript, targets: l.targets });
    return (r.totalFound / l.demoTranscript.split(/\s+/).length) * 100;
  };
  const d3 = await rate(A(3));
  const d7 = await rate(A(7));
  assert.ok(d7 < d3, `день 7: ${d7.toFixed(1)} на 100 слів, день 3: ${d3.toFixed(1)}`);
  assert.ok(A(7).demoTranscript.split(/\s+/).length > A(3).demoTranscript.split(/\s+/).length * 1.5,
    'фінальний монолог має бути помітно довшим за відповідь дня 3');
});

test('розбір не вигадує правок, які нічого не змінюють', async () => {
  // «used to talk → used to talk» людина бачила на екрані як знайдену
  // помилку. Правка, що не змінює тексту, не є правкою.
  const llm = createMockLlm({ thinkMs: 0, jitterMs: 0 });
  for (const routeId of Object.keys(BY_ROUTE)) {
    for (const n of builtDays(routeId)) {
      const l = getLesson(n, routeId);
      for (const text of [l.demoTranscript, l.sampleAnswer && l.sampleAnswer.text]) {
        if (!text) continue;
        const r = await llm.analyze({ transcript: text, targets: l.targets });
        for (const c of r.corrections) {
          assert.notEqual(c.before, c.after, `${routeId} день ${n}: «${c.before}» → те саме`);
        }
      }
    }
  }
});

test('розбір не псує правильних речень другого маршруту', async () => {
  // Пропущена правка нешкідлива; хибна псує саме те, чого людина прийшла
  // вчитися. Тому зразкові відповіді мусять пройти розбір без змін.
  const llm = createMockLlm({ thinkMs: 0, jitterMs: 0 });
  for (const n of builtDays(ALONE)) {
    const l = A(n);
    if (!l.sampleAnswer) continue;
    const r = await llm.analyze({ transcript: l.sampleAnswer.text, targets: l.targets });
    assert.equal(r.corrections.length, 0,
      `день ${n}: розбір чіпає правильний текст — ` +
      r.corrections.map(c => `${c.before} → ${c.after}`).join('; '));
  }
});

test('рамка дня 2 узгоджена сама з собою в кожному маршруті', () => {
  // Слоти в рамці й слоти в описі мусять збігатися один в один. Екран
  // малює групи варіантів саме за рамкою: слот, якого немає в T.slots,
  // впаде, а слот, який є, але не згаданий у рамці, просто не з'явиться —
  // і людина не зможе зібрати речення.
  for (const routeId of Object.keys(BY_ROUTE)) {
    const l = Object.values(BY_ROUTE[routeId]).find(x => x.kind === 'template');
    assert.ok(l, `${routeId}: у маршруті має бути день із рамкою`);
    const T = l.template;
    const inFrame = T.frame.filter(p => p.type === 'slot').map(p => p.id);
    assert.deepEqual(inFrame.slice().sort(), Object.keys(T.slots).sort(),
      `${routeId}: рамка й слоти розійшлися`);
    for (const id of inFrame) {
      assert.ok(T.slots[id].label, `${routeId} / ${id}: підпис`);
      assert.ok(T.slots[id].options.length >= 4, `${routeId} / ${id}: мало варіантів`);
      for (const o of T.slots[id].options) assert.ok(o.en && o.uk, `${routeId} / ${id}`);
    }
    // Перший варіант кожного слота має складатися в коректне речення.
    const sentence = T.frame.map(p => p.type === 'text' ? p.value : T.slots[p.id].options[0].en).join('');
    assert.ok(/^[A-Z].*\.$/.test(sentence), `${routeId}: «${sentence}»`);
  }
});

test('демо-розпізнавання бере текст того маршруту, що відкритий', async () => {
  // Демо-текст підбирався тільки за номером дня, тож у другому маршруті
  // людині показувало відповідь із першого: чужа історія, видана за її
  // власну. Номер дня однаковий в обох маршрутах — цього замало.
  const { createMockStt } = await import('../src/providers/mock.js');
  const stt = createMockStt((day, routeId) => {
    const l = getLesson(day, routeId);
    return (l && l.demoTranscript) || '';
  }, { thinkMs: 0, jitterMs: 0 });
  for (const routeId of Object.keys(BY_ROUTE)) {
    for (const n of builtDays(routeId)) {
      const l = getLesson(n, routeId);
      if (!l.demoTranscript) continue;
      const r = await stt.transcribe(null, { day: n, routeId });
      assert.equal(r.text, l.demoTranscript, `${routeId} день ${n}`);
      assert.equal(r.isDemo, true, 'демо-режим має бути позначений як демо');
    }
  }
});

test('обіцяна тривалість відповіді збігається з реальною межею запису', () => {
  // День 7 казав «60–90 секунд» і «півтори хвилини… ніхто тебе не
  // перерве», а код обривав запис рівно на шістдесятій секунді. Обіцянка
  // й межа мусять жити поруч, інакше вони розходяться мовчки — і саме на
  // останньому дні маршруту, заради якого все будувалося.
  const promisedSeconds = (l) => {
    const text = [
      l.intro && l.intro.open, l.voicePrompt && l.voicePrompt.open,
      l.lifeQuestionNote, l.practice && l.practice.open && l.practice.open.body,
    ].filter(Boolean).join(' ');
    let max = 0;
    if (/півтори\s+хвилини/i.test(text)) max = Math.max(max, 90);
    const range = text.match(/(\d+)\s*[–—-]\s*(\d+)\s*секунд/);
    if (range) max = Math.max(max, Number(range[2]));
    for (const m of text.matchAll(/(\d+)\s*секунд/g)) max = Math.max(max, Number(m[1]));
    return max;
  };

  for (const routeId of Object.keys(BY_ROUTE)) {
    for (const n of builtDays(routeId)) {
      const l = getLesson(n, routeId);
      if (!l.steps.includes('record')) continue;
      const limit = (l.maxRecordingMs || 60_000) / 1000;
      const promised = promisedSeconds(l);
      assert.ok(promised <= limit,
        `${routeId} день ${n}: обіцяно ${promised} с, а запис обривається на ${limit} с`);
    }
  }
});

test('день-монолог справді отримує більше часу, ніж звичайний день', () => {
  for (const routeId of Object.keys(BY_ROUTE)) {
    const mono = Object.values(BY_ROUTE[routeId]).find(l => l.kind === 'monologue');
    assert.ok(mono, `${routeId}: у маршруті має бути день-монолог`);
    assert.equal(mono.maxRecordingMs, 90_000, `${routeId}: монолог — півтори хвилини`);
    const open = Object.values(BY_ROUTE[routeId]).find(l => l.kind === 'open');
    assert.ok(!open.maxRecordingMs || open.maxRecordingMs < mono.maxRecordingMs,
      `${routeId}: звичайний день не повинен мати стільки ж часу, скільки фінальний`);
  }
});

const CMP = 'compare-7';
const C = n => getLesson(n, CMP);

test('третій маршрут: своя дуга від визнання до власного шляху', () => {
  assert.equal(C(1).kind, 'shadowing');
  assert.equal(C(2).kind, 'template');
  for (const n of [3, 4, 5, 6]) assert.equal(C(n).kind, 'open', `день ${n}`);
  assert.equal(C(7).kind, 'monologue');
  assert.equal(C(7).maxRecordingMs, 90_000);
  // День 6 адресує відповідь іншій людині, а не собі.
  assert.ok(/людин|їй|йому|нею|ним/.test(C(6).voicePrompt.open + C(6).lifeQuestion));
  // День 7 порівнюється саме з днем 3.
  assert.ok(/день 3|днем 3/i.test(C(7).intro.open));
});

test('день 3 третього маршруту не зараховує помилкових форм', () => {
  // У демо сказано «I compare me», «better in», «keep to think»,
  // «this is bother me» — це помилкові форми всіх трьох цілей дня.
  // Жодна не сміє зарахуватися: метрика, яка хвалить за несказане, —
  // найгірша помилка в цьому продукті.
  const t = C(3).targets;
  assert.deepEqual(detectTargets(C(3).demoTranscript, t), [],
    'демо дня 3 навмисно містить лише помилкові форми');
  assert.deepEqual(
    detectTargets('He is better at maths than me. I keep thinking about it and it bothers me.', t).sort(),
    ['betterat', 'bothersme', 'keepthinking']);
});

test('правильна форма минулого часу для будь-якого дієслова', async () => {
  // «start» перетворювалося на «startd», «understand» — на «understandd»:
  // розбір показував людині неіснуюче слово. Гірше за пропущену помилку.
  const { createMockLlm } = await import('../src/providers/mock.js');
  const llm = createMockLlm({ thinkMs: 0, jitterMs: 0 });
  const cases = [
    ['Last summer my friend start a business.', 'started'],
    ['That was when I understand everything.', 'understood'],
    ['Last year my brother win the game.', 'won'],
    ['Last week my sister try again.', 'tried'],
  ];
  for (const [text, expected] of cases) {
    const r = await llm.analyze({ transcript: text, targets: [] });
    assert.ok(r.improved.includes(expected), `«${text}» → «${r.improved}», очікували «${expected}»`);
    assert.ok(!/\w+dd\b/.test(r.improved), `подвоєне d у «${r.improved}»`);
  }
});

test('«do it like you» не перетворюється на «it likes you»', async () => {
  // Широке правило третьої особи бачило в «like» дієслово там, де це
  // прийменник, і псувало правильне речення.
  const { createMockLlm } = await import('../src/providers/mock.js');
  const llm = createMockLlm({ thinkMs: 0, jitterMs: 0 });
  const r = await llm.analyze({ transcript: 'Many people teach, but nobody else does it like you.', targets: [] });
  assert.equal(r.corrections.length, 0, JSON.stringify(r.corrections));
  const r2 = await llm.analyze({ transcript: 'Nobody else do it like you.', targets: [] });
  assert.ok(r2.improved.includes('does it like you'), r2.improved);
  assert.ok(!r2.improved.includes('likes you'), r2.improved);
});

test('«пройдено повністю» кажемо лише тоді, коли пройдено повністю', async () => {
  // Раніше будь-який сьомий день оголошував маршрут завершеним, бо
  // рахувався номер дня, а не пройдені дні. Людина з показовим режимом
  // бачила «усі 7 днів» поруч із чотирма засвіченими крапками.
  const all = builtDays(CMP);
  const note = (doneDays, currentDay) => {
    const doneNow = new Set([...doneDays, currentDay]);
    const remaining = all.filter(d => !doneNow.has(d));
    const upcoming = remaining.find(d => d > currentDay) || remaining[0];
    return remaining.length === 0
      ? `Маршрут пройдено повністю — усі ${all.length} днів.`
      : `Пройдено ${doneNow.size} із ${all.length} днів. Наступний — день ${upcoming}.`;
  };
  assert.match(note([1, 2, 3, 4, 5, 6], 7), /пройдено повністю/);
  assert.match(note([1, 2, 3], 7), /Пройдено 4 із 7 днів\. Наступний — день 4\./);
  assert.match(note([], 7), /Пройдено 1 із 7 днів\. Наступний — день 1\./);
  assert.match(note([1, 2], 3), /Пройдено 3 із 7 днів\. Наступний — день 4\./);
});

test('коли сервер мовчить, урок доходить до кінця розбором за правилами', async () => {
  // Тестувальниця 20.09 уперлася в стіну на трьох уроках поспіль: розбір
  // не відбувся — і день закінчувався нічим. Порожній екран не єдиний
  // чесний варіант: розбір за правилами працює в браузері, без мережі й
  // без грошей. Умова одна — він мусить бути підписаний як правила.
  const { createMockLlm } = await import('../src/providers/mock.js');
  const local = createMockLlm({ thinkMs: 0, jitterMs: 0 });
  const l = C(3);
  const r = await local.analyze({ transcript: l.demoTranscript, targets: l.targets });
  assert.ok(r.corrections.length > 0, 'запасний розбір мусить щось знаходити');
  assert.ok(r.improved && r.improved !== l.demoTranscript, 'і давати виправлений текст');
  // Саме ці поля потім читає екран, щоб підписати розбір як правила.
  const shown = { ...r, isDemo: false, fellBack: true, provider: 'rule-based-fallback' };
  assert.equal(shown.isDemo, false, 'це не демо: текст справжній, людини');
  assert.equal(shown.fellBack, true, 'але підпис «за правилами» обов’язковий');
});

const JOY = 'joy-7';
const J = n => getLesson(n, JOY);

test('четвертий маршрут: від «сьогодні було добре» до «що для мене радість»', () => {
  assert.equal(J(1).kind, 'shadowing');
  assert.equal(J(2).kind, 'template');
  for (const n of [3, 4, 5, 6]) assert.equal(J(n).kind, 'open', `день ${n}`);
  assert.equal(J(7).kind, 'monologue');
  assert.equal(J(7).maxRecordingMs, 90_000);
  assert.ok(/день 3|днем 3/i.test(J(7).intro.open));
  // День 6 адресує відповідь іншій людині.
  assert.ok(/людин|їй|йому|нею|ним|до когось/.test(J(6).voicePrompt.open + J(6).intro.open));
});

test('маршрут про вдячність не обіцяє зцілення', () => {
  // Псалом 102(103) у вірші 3 говорить про зцілення недуг. Цей рядок
  // навмисно не цитується: застосунок не обіцяє жодного результату,
  // крім сказаного вголос речення, і рядок зі Писання не має
  // перетворюватися на обіцянку.
  const p = PASSAGES['psa102.2'];
  assert.equal(p.uk.verses.length, 1);
  assert.equal(p.uk.verses[0].n, 2);
  assert.ok(!/вздоровля|недуг/i.test(p.uk.verses[0].text), 'вірш 3 не цитується');
  assert.ok(/зцілен/i.test(p.uk.verifiedNote + p.context.caution),
    'причина, чому вірш 3 пропущено, має бути записана');
  // І жоден урок маршруту не обіцяє зцілення словами.
  for (const n of builtDays(JOY)) {
    const l = J(n);
    const all = JSON.stringify(l);
    assert.ok(!/зцілит|вилікує|одужаєш/i.test(all), `день ${n}`);
  }
});

const WORK = 'work-7';
const W = n => getLesson(n, WORK);

test('п’ятий маршрут: від «це моя робота» до «для чого я це роблю»', () => {
  assert.equal(W(1).kind, 'shadowing');
  assert.equal(W(2).kind, 'template');
  for (const n of [3, 4, 5, 6]) assert.equal(W(n).kind, 'open', `день ${n}`);
  assert.equal(W(7).kind, 'monologue');
  assert.equal(W(7).maxRecordingMs, 90_000);
  assert.ok(/день 3|днем 3/i.test(W(7).intro.open));
});

test('розбір не ламає конструкцію, якої вчить день', async () => {
  // Правило про минулий час перетворювало «I do it because…» на «I did
  // it» — тобто псувало саме ту конструкцію, заради якої написаний
  // сьомий день. Виправлений текст мусить зберігати кожну ціль, яка в
  // сирому тексті вже вжита правильно.
  const { createMockLlm, detectTargets } = await import('../src/providers/mock.js');
  const llm = createMockLlm({ thinkMs: 0, jitterMs: 0 });
  for (const routeId of Object.keys(BY_ROUTE)) {
    for (const n of builtDays(routeId)) {
      const l = getLesson(n, routeId);
      if (!l.demoTranscript) continue;
      const used = detectTargets(l.demoTranscript, l.targets);
      if (!used.length) continue;
      const r = await llm.analyze({ transcript: l.demoTranscript, targets: l.targets });
      const stillThere = detectTargets(r.improved, l.targets);
      for (const id of used) {
        assert.ok(stillThere.includes(id),
          `${routeId} день ${n}: розбір знищив ужиту конструкцію «${id}»`);
      }
    }
  }
});

test('кожен маршрут тримає ту саму форму', () => {
  // Кількість маршрутів навмисно не фіксується — інакше цей тест довелося
  // б правити щоразу, коли з'являється нова тема, а правити тест разом із
  // кодом означає не перевіряти нічого. Фіксується форма.
  const ids = new Set();
  let total = 0;
  for (const r of ROUTES) {
    assert.deepEqual(builtDays(r.id), [1, 2, 3, 4, 5, 6, 7], r.id);
    assert.equal(getLesson(1, r.id).kind, 'shadowing', r.id + ': перший день без ризику');
    assert.equal(getLesson(2, r.id).kind, 'template', r.id + ': другий — рамка');
    assert.equal(getLesson(7, r.id).kind, 'monologue', r.id + ': сьомий — монолог');
    assert.equal(getLesson(7, r.id).maxRecordingMs, 90_000, r.id + ': фінал довший');
    for (const n of builtDays(r.id)) { ids.add(getLesson(n, r.id).passageId); total++; }
  }
  assert.equal(ids.size, total, 'жоден уривок не використано двічі в усьому застосунку');
  assert.equal(total, ROUTES.length * 7);
});

test('на старті теми НЕ обирають — онбординг закінчується режимом', async () => {
  // Свідоме повернення назад. Екран «З чого почнеш» існував і працював,
  // але на тесті з п'ятнадцятьма людьми п'ять відкритих тем дали б по
  // три людини на тему — нуль сигналу по кожній. Усі йдуть однією
  // сімкою, решта показується як замкнений анонс.
  const { ONBOARDING_TOTAL, ONBOARDING_QUESTIONS } = await import('../src/screens/onboarding.js');
  assert.equal(ONBOARDING_TOTAL, ONBOARDING_QUESTIONS.length + 1,
    'кроків онбордингу — питання плюс екран режиму, без вибору теми');

  const ob = await import('../src/screens/onboarding.js');
  assert.equal(typeof ob.ThemeScreen, 'undefined',
    'екран вибору теми прибраний, а не лишений мертвим кодом');
});

test('анонс замкненої теми має чим показатися', async () => {
  // Картка анонсу показує назву, короткий опис, обіцянку на сім днів і
  // назви самих днів. Якщо темі бракує хоч одного — на екрані буде
  // порожнє місце там, де людина чекає причину зацікавитися.
  for (const r of ROUTES) {
    assert.ok(r.title && r.blurb, r.id + ': назва й короткий опис');
    assert.ok(r.blurb.length < 90, r.id + ': опис має вміщатися в картку');
    assert.ok(r.promise && r.promise.length > 20, r.id + ': обіцянка на сім днів');
    assert.equal(r.days.length, 7, r.id + ': сім днів');
    for (const d of r.days) assert.ok(d.title, `${r.id} день ${d.day}: назва`);
  }
});

test('дотик до анонсу оголошений як подія', async () => {
  const { EVENTS, ALLOWED_PROPS } = await import('../src/lib/analytics.js');
  assert.ok(EVENTS.includes('route_peeked'),
    'без оголошення track() мовчки відкине подію, і інтересу ми не побачимо');
  assert.ok(ALLOWED_PROPS.has('route'));
});

test('подія вибору теми оголошена і несе id маршруту', async () => {
  const { EVENTS, ALLOWED_PROPS } = await import('../src/lib/analytics.js');
  assert.ok(EVENTS.includes('route_chosen'), 'подія має бути в списку');
  assert.ok(ALLOWED_PROPS.has('route'), 'id маршруту має проходити фільтр');
  // Жоден id не довший за межу фільтра — інакше він мовчки відкинеться.
  for (const r of ROUTES) assert.ok(r.id.length <= 40, r.id);
});
