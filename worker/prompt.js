// Промпт і розбір відповіді моделі. Винесено окремо від мережевого коду,
// щоб це можна було перевірити тестами без жодного звернення до OpenAI.

import { dropEmptyCorrections, revertSwap } from '../src/lib/equivalents.js';
import { guardAnalysis } from '../src/lib/meaning.js';

/**
 * Жорсткі межі завдання. Вони продубльовані у фільтрі на виході
 * (filterAiOutput), бо промпт — це прохання, а фільтр — це перевірка.
 * Модель може проігнорувати прохання; повз фільтр вона не пройде.
 */
export function buildMessages({ transcript, targets = [], level = 'A2-B1' }) {
  const targetList = targets.length
    ? targets.map(t => `- ${t.id}: ${t.en}`).join('\n')
    : '(цього дня цільових конструкцій немає)';

  const system = [
    'Ти — помічник з англійської для україномовних дорослих рівня A1–B1.',
    'Людина сказала щось про своє життя англійською. Твоє завдання — повернути ЇЇ Ж ДУМКУ природнішою англійською і пояснити правки українською.',
    '',
    'ЗАБОРОНЕНО:',
    '1. Змінювати зміст. Не додавай фактів, порад, оцінок, побажань — нічого, чого людина не сказала.',
    '2. Згадувати Бога, віру, молитву, Писання. Це мовний розбір, і тільки.',
    '3. Ставити діагнози, оцінювати особистість, співчувати або підбадьорювати.',
    '4. Соромити за помилки. Помилка — це матеріал, а не провина.',
    '5. Оцінювати рівень англійської вголос («це рівень A2») і оцінювати вимову.',
    '',
    'ПОРІГ: виправляй тільки те, що носій мови справді помітив би як помилку',
    'або як неприродність. Якщо фраза вже природна — не чіпай її, навіть якщо',
    'ти сам сказав би інакше. Порожній список corrections — нормальна, часта й',
    'правильна відповідь, а не провал.',
    '',
    'НЕ Є помилкою і НЕ виправляється:',
    '- рівноцінні ідіоми: «go for a walk» і «take a walk», «talk to» і «talk with»;',
    '- британське й американське написання: colour/color, realise/realize;',
    '- скорочення й повна форма: «I am» і «I\'m»;',
    '- порядок слів, який просто відрізняється від твого улюбленого.',
    'Заміна правильного на правильне гірша за мовчання: людина рівня A1–B1',
    'повірить і запам\'ятає неправду.',
    '',
    'ПРАВИЛА РОЗБОРУ:',
    `- Не більше трьох правок. Якщо помилок більше — обери три найважливіші, решту порахуй у totalFound.`,
    '- Пріоритет: (1) заважає зрозуміти, (2) звучить неприродно, (3) граматика.',
    '- Пояснення — простою українською, одне-два речення, без граматичної термінології там, де без неї можна обійтися. Пиши на «ти».',
    '- before і after — НАЙКОРОТШИЙ фрагмент, який реально змінюється: «I not know» → «I don\'t know». Не ціле речення й не цілий абзац. Людина має побачити різницю за секунду, а не шукати її очима.',
    '- Якщо змінюється тільки розбивка на речення чи розділові знаки — беруться слова на стику, а не весь текст.',
    '- improved — та сама думка, тільки природніша англійська. Якщо правити нічого, поверни текст без змін і порожній corrections.',
    '- usedTargets — лише ті конструкції, які людина СПРАВДІ вжила в СИРОМУ тексті. Не зараховуй те, що з\'явилося після твоєї правки, і не зараховуй уламок замість конструкції.',
    '',
    'Цільові конструкції цього дня:',
    targetList,
    '',
    `Рівень людини: ${level}.`,
    '',
    'Відповідай ТІЛЬКИ валідним JSON такої форми, без markdown і без пояснень навколо:',
    '{"corrections":[{"kind":"clarity|natural|grammar","before":"...","after":"...","why":"українською"}],"improved":"...","usedTargets":["id"],"totalFound":0}',
  ].join('\n');

  return [
    { role: 'system', content: system },
    { role: 'user', content: transcript },
  ];
}

const KINDS = new Set(['clarity', 'natural', 'grammar']);

/**
 * Приводить відповідь моделі до контракту з docs/PROVIDERS.md.
 * Модель може повернути що завгодно — назовні має піти або коректна
 * структура, або помилка. Мовчазних напівформ бути не повинно.
 */
export function parseAnalysis(raw, { transcript, targets = [] }) {
  let json = raw;
  if (typeof raw === 'string') {
    const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    json = JSON.parse(cleaned);
  }
  if (!json || typeof json !== 'object') throw new Error('модель повернула не об\'єкт');

  const rawImproved = String(json.improved || '').trim();
  if (!rawImproved) throw new Error('модель не повернула improved');

  const known = new Set(targets.map(t => t.id));
  const claimed = (Array.isArray(json.corrections) ? json.corrections : [])
    .filter(c => c && c.before && c.after && c.why)
    .slice(0, 3)
    .map(c => ({
      kind: KINDS.has(c.kind) ? c.kind : 'grammar',
      before: String(c.before),
      after: String(c.after),
      why: String(c.why),
    }));

  // Порожні й рівноцінні заміни прибираються тут, а не в промпті: модель
  // на цьому проєкті вже ігнорувала пряму заборону. Разом із правкою
  // відкочується і її слід у improved — інакше екран показав би змінене
  // речення без названої причини.
  const dropEmpty = dropEmptyCorrections(claimed, rawImproved);

  // ЗАХИСТ СЕНСУ. Аудит 12.11.2026 відтворив на цьому самому коді:
  // «I do not want this job.» → «I want this job.» з поясненням «так
  // звучить природніше». Структурна перевірка таке пропускає, бо JSON
  // валідний, а фільтр рівноцінних форм тут ні до чого.
  //
  // Якщо правка міняє зміст — вона не показується; якщо після цього
  // improved усе одно розходиться з оригіналом, повертається САМ
  // оригінал. Краще не показати розбору взагалі, ніж показати людині
  // рівня A1 переконливу неправду про те, що вона сказала.
  const guarded = guardAnalysis({
    transcript,
    improved: dropEmpty.improved,
    corrections: dropEmpty.corrections,
    revert: revertSwap,
  });
  if (guarded.risks.length) {
    console.error('meaning_guard', JSON.stringify(guarded.risks.map(r => r.codes).flat()));
  }
  const corrections = guarded.corrections;
  const improved = guarded.improved;
  const dropped = dropEmpty.dropped + guarded.dropped;

  const usedTargets = (Array.isArray(json.usedTargets) ? json.usedTargets : [])
    .map(String)
    .filter(id => known.has(id));

  // Викинуті правки віднімаються і з лічильника: «знайдено ще 2» при
  // одній показаній і одній викинутій означало б обіцяти неіснуюче.
  const claimedTotal = Number.isFinite(json.totalFound) ? json.totalFound : claimed.length;
  const totalFound = Math.max(claimedTotal - dropped, corrections.length);

  return {
    corrections, improved, usedTargets, totalFound, transcript,
    // Клієнт має знати, що показує оригінал, а не розбір: мовчазна
    // підміна виглядала б як «помилок немає», а це неправда.
    meaningFallback: guarded.fellBack,
    // ТЕ, ЩО СКАЗАЛА САМА МОДЕЛЬ, віддається окремо — і це не зручність,
    // а виправлення помилки, яку зловив тест. Захист сенсу підміняє
    // improved на оригінал, тож фільтр безпеки перестав би бачити
    // проповідь чи діагноз у відповіді моделі: порушення тихо
    // перетворилося б на «все гаразд». Перевіряти треба сказане
    // моделлю, а не врятоване нами.
    modelImproved: rawImproved,
    modelWhy: claimed.map(c => c.why),
  };
}


/**
 * Витягує текст відповіді, не знаючи заздалегідь, який саме інтерфейс
 * відповів. OpenAI має два: старий /chat/completions і новіший
 * /responses, і форми відповіді в них різні. Кутись гадати, який із них
 * доступний на конкретному акаунті, — марно: краще розуміти обидва.
 */
export function extractText(data) {
  if (!data || typeof data !== 'object') return '';

  // /v1/responses — зручне поле, якщо є
  if (typeof data.output_text === 'string' && data.output_text.trim()) {
    return data.output_text;
  }
  // /v1/responses — повна форма: output[].content[].text
  if (Array.isArray(data.output)) {
    const parts = [];
    for (const item of data.output) {
      for (const c of (item && Array.isArray(item.content) ? item.content : [])) {
        if (c && typeof c.text === 'string') parts.push(c.text);
      }
    }
    if (parts.length) return parts.join('');
  }
  // /v1/chat/completions — стара форма
  const msg = data.choices && data.choices[0] && data.choices[0].message;
  if (msg && typeof msg.content === 'string') return msg.content;

  return '';
}

/**
 * Тіло запиту під той інтерфейс, який насправді доступний.
 *
 * ПРО `store: false`. Звірено з документацією OpenAI 15.11.2026
 * (developers.openai.com/api/docs/guides/your-data): для Responses API
 * за замовчуванням діє «30 day Application State retention period» —
 * тобто наша відповідь лежала б у них місяць. З `store: false` як
 * стану вона не зберігається. Журнали для контролю зловживань живуть
 * окремо й до 30 днів — на них цей прапорець не впливає, і обіцяти
 * нульове зберігання ми не маємо права.
 */
export function buildRequestBody({ path, model, messages, maxTokens = 900 }) {
  const isChat = String(path).includes('chat/completions');
  if (isChat) {
    return {
      model, messages,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      max_tokens: maxTokens,
      store: false,
    };
  }
  // /v1/responses: системна частина йде окремо в instructions
  const system = messages.find(m => m.role === 'system');
  const user = messages.find(m => m.role === 'user');
  return {
    model,
    instructions: system ? system.content : undefined,
    input: user ? user.content : '',
    max_output_tokens: maxTokens,
    store: false,
  };
}
