// ВЕРИФІКОВАНИЙ біблійний текст. Ніколи не генерується AI.
// Кожен запис зберігає, з чим саме звірено і коли.

export const TRANSLATIONS = {
  BSB: {
    code: 'BSB',
    title: 'Berean Standard Bible',
    licence: 'Public domain (CC0)',
    licenceUrl: 'https://bsb.freely.giving/',
    note: 'Дозволено комерційне використання без роялті й без обов\'язкової атрибуції.',
  },
  OHIENKO: {
    code: 'UBIO',
    title: 'Біблія в перекладі Івана Огієнка',
    licence: 'CC BY-SA — за дозволом Українського Біблійного Товариства (видання до 1991 р.)',
    licenceUrl: 'https://blog.wikimedia.org.ua/2013/11/27/otrymano-dozvil-bibliyi-pereklad-ogiyenka/',
    note: 'Пряма ліцензія від УБТ для цифрового комерційного продукту ще НЕ отримана — запит надіслано. Див. docs/LICENCES.md.',
  },
};

/**
 * status: 'verified' — текст звірено щонайменше з двома незалежними джерелами.
 *         'unverified' — показується як позначений placeholder, без вигаданого тексту.
 */
export const PASSAGES = {
  'php4.6-7': {
    id: 'php4.6-7',
    refUk: 'До Филип\'ян 4:6–7',
    refEn: 'Philippians 4:6–7',
    uk: {
      status: 'verified',
      translation: 'OHIENKO',
      verses: [
        { n: 6, text: 'Ні про що не турбуйтесь, а в усьому нехай виявляються Богові ваші бажання молитвою й проханням з подякою.' },
        { n: 7, text: 'І мир Божий, що вищий від усякого розуму, хай береже серця ваші та ваші думки у Христі Ісусі.' },
      ],
      verifiedAgainst: [
        { source: 'parafia.org.ua — Біблія за Огієнком', date: '2026-09-16' },
        { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-16' },
      ],
      verifiedNote: 'Обидва джерела дали ідентичний текст. Книга «Божі обітниці» використана лише як тематична карта, а не як джерело цитати.',
    },
    en: {
      status: 'verified',
      translation: 'BSB',
      verses: [
        { n: 6, text: 'Be anxious for nothing, but in everything, by prayer and petition, with thanksgiving, present your requests to God.' },
        { n: 7, text: 'And the peace of God, which surpasses all understanding, will guard your hearts and your minds in Christ Jesus.' },
      ],
      verifiedAgainst: [{ source: 'biblehub.com/bsb — Philippians 4', date: '2026-09-14' }],
      verifiedNote: 'Звірено дослівно.',
    },
    // Контекст пише ЛЮДИНА-редактор. Це не Писання і не вихід AI.
    context: {
      author: 'Редакторський коментар (людина)',
      body: 'Павло пише цей лист із-під варти, чекаючи на вирок. «Не турбуйтесь» — це не порада людини, у якої все склалося добре. Це слова людини, яка сама сидить у невизначеності й не знає, чим усе закінчиться. Тому текст говорить не про те, щоб перестати думати про майбутнє, а про те, куди подіти тривогу, коли вона вже є.',
      caution: 'Текст не обіцяє, що обставини зміняться. Він говорить про внутрішній стан усередині незмінених обставин.',
    },
  },
};


/* ── День 1 ── */
PASSAGES['2ti1.7'] = {
  id: '2ti1.7',
  refUk: 'II до Тимофія 1:7',
  refEn: '2 Timothy 1:7',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 7, text: 'Бо не дав нам Бог духа страху, але сили, і любови, і здорового розуму.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-17' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-17' },
    ],
    verifiedNote: 'Обидва джерела дали ідентичний текст.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 7, text: 'For God has not given us a spirit of fear, but of power, love, and self-control.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — 2 Timothy 1', date: '2026-09-14' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Павло пише це з-під варти молодому Тимофію, якому страшно очолювати громаду. Це не гасло на стіну — це лист старшого до переляканого хлопця, який хоче все кинути. «Дух страху» тут не про боягузтво характеру, а про той параліч, коли людина не робить навіть того, що добре вміє.',
    caution: 'Текст не обіцяє, що страх зникне. Він говорить про те, звідки страх НЕ приходить — і що поруч зі страхом є ще три речі.',
  },
};

/* ── День 2 ── */
PASSAGES['jhn14.27'] = {
  id: 'jhn14.27',
  refUk: 'Від Івана 14:27',
  refEn: 'John 14:27',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 27, text: 'Зоставляю вам мир, мир Свій вам даю! Я даю вам не так, як дає світ. Серце ваше нехай не тривожиться, ані не лякається!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-17' },
      { source: 'wordproject.org — Біблія за Огієнком', date: '2026-09-17' },
    ],
    verifiedNote: 'Обидва джерела дали ідентичний текст; третє (only.bible) підтвердило першу половину вірша дослівно.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 27, text: 'Peace I leave with you; My peace I give to you. I do not give to you as the world gives. Do not let your hearts be troubled; do not be afraid.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — John 14', date: '2026-09-14' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Це останній вечір перед арештом. Ісус говорить ці слова людям, які за кілька годин розбіжаться від страху — і Він це знає. Тобто мир обіцяно не замість кризи, а всередині неї, і не тим, хто добре тримається, а тим, хто зараз не втримається.',
    caution: 'Це не обіцянка, що стане спокійно. Це про те, звідки береться спокій тоді, коли спокійно не стає.',
  },
};


/* ── День 4 ── */
PASSAGES['isa43.2'] = {
  id: 'isa43.2',
  refUk: 'Ісаї 43:2',
  refEn: 'Isaiah 43:2',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 2, text: 'Коли переходитимеш через води, Я буду з тобою, а через річки не затоплять тебе, коли будеш огонь переходити, не попечешся, і не буде палити тебе його полум\'я.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-18' },
      { source: 'wordproject.org — Біблія за Огієнком', date: '2026-09-18' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-18' },
    ],
    verifiedNote: 'Усі три джерела дали ідентичний текст. Увага: у книзі «Божі обітниці» цей вірш надруковано в іншій редакції — ще одна причина не брати цитат із неї.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 2, text: 'When you pass through the waters, I will be with you; and when you go through the rivers, they will not overwhelm you. When you walk through the fire, you will not be scorched; the flames will not set you ablaze.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Isaiah 43', date: '2026-09-14' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Це сказано народові у вавилонському полоні — людям, які вже втратили дім, храм і країну. Не тим, у кого попереду випробування, а тим, хто вже всередині нього. І сказано «коли переходитимеш», а не «якщо».',
    caution: 'Тут не обіцяно, що води не буде. Обіцяно, що через неї не доведеться йти самому. Це різні речі, і плутати їх — означає готувати собі розчарування.',
  },
};

/* ── День 5 ── */
PASSAGES['isa41.10'] = {
  id: 'isa41.10',
  refUk: 'Ісаї 41:10',
  refEn: 'Isaiah 41:10',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 10, text: 'не бійся, з тобою бо Я, і не озирайсь, бо Я Бог твій! Зміцню Я тебе, і тобі поможу, і правицею правди Своєї тебе Я підтримаю.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-18' },
      { source: 'wordproject.org — Біблія за Огієнком', date: '2026-09-18' },
    ],
    verifiedNote: 'Обидва джерела дали ідентичний текст. Вірш починається з малої літери, бо в оригіналі це продовження речення — так він і надрукований.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 10, text: 'Do not fear, for I am with you; do not be afraid, for I am your God. I will strengthen you; I will surely help you; I will uphold you with My righteous right hand.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Isaiah 41', date: '2026-09-14' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Той самий полон, той самий адресат, що й учора. Але тут інша інтонація: чотири обіцянки поспіль — буду з тобою, зміцню, поможу, підтримаю. Це не «перестань боятися», а «роби, і поки ти робиш — я тримаю».',
    caution: 'Текст не каже, що страх зникне. Він каже, що страх не мусить бути останнім словом. Мужність тут — не відсутність страху, а дія попри нього.',
  },
};


/* ── День 6 ── */
PASSAGES['1pe5.7'] = {
  id: '1pe5.7',
  refUk: 'І Петра 5:7',
  refEn: '1 Peter 5:7',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 7, text: 'Покладіть на Нього всю вашу журбу, бо Він опікується вами!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-18' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-18' },
    ],
    verifiedNote: 'Обидва джерела дали ідентичний текст.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 7, text: 'Cast all your anxiety on Him, because He cares for you.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — 1 Peter 5', date: '2026-09-14' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Петро пише християнам, які живуть під переслідуванням — людям, у яких є реальні підстави триматися й не скаржитися. Англійське «cast» тут різке й фізичне: жбурнути з себе, а не акуратно передати з рук у руки. Українське «покладіть» звучить м\'якше, ніж в оригіналі.',
    caution: 'Це не про те, щоб перестати відповідати за своє життя. Це про те, що нести все самому — не чеснота, а звичка, якої ніхто від тебе не вимагав.',
  },
};

/* ── День 7 ── */
PASSAGES['psa26.1-3'] = {
  id: 'psa26.1-3',
  refUk: 'Псалом 27:1, 3',
  refEn: 'Psalm 27:1, 3',
  numbering: 'У частині українських видань цей псалом має номер 26.',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 1, text: 'Давидів. Господь моє світло й спасіння моє, кого буду боятись? Господь то твердиня мого життя, кого буду лякатись?' },
      { n: 3, text: 'Коли проти мене розложиться табір, то серце моє не злякається, коли проти мене повстане війна, я надіятись буду на те, на поміч Його!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, UBIO — «ПСАЛОМ 26 (27)»', date: '2026-09-18' },
      { source: 'wordproject.org — Псалом 27', date: '2026-09-18' },
      { source: 'only.bible — Псалом 27 (вірш 1)', date: '2026-09-18' },
    ],
    verifiedNote: 'Увага на нумерацію: видання Огієнка нумерують псалми по-різному. bible.com друкує «ПСАЛОМ 26 (27)» — септуагінтна нумерація з масоретською в дужках; only.bible і wordproject подають той самий текст як Псалом 27. Тому в застосунку показані обидва номери. Текст вірша 1 звірено з трьома джерелами, вірша 3 — з двома.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 1, text: 'The LORD is my light and my salvation — whom shall I fear? The LORD is the stronghold of my life — whom shall I dread?' },
      { n: 3, text: 'Though an army encamps around me, my heart will not fear; though a war breaks out against me, I will be confident.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Psalm 27', date: '2026-09-14' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Давид пише це не з безпечного місця. «Табір», «війна» — не метафори з красивого вірша, а те, що з ним справді відбувалося. І питання «кого буду боятись?» тут не означає, що страху немає. Воно означає, що страх більше не вирішує, що робити далі.',
    caution: 'Цей текст не обіцяє, що табору не буде. Він про те, ким ти стоїш перед ним. Різниця між «не боюся» і «боюся, але стою» — і є весь цей маршрут.',
  },
};

export function getPassage(id) { return PASSAGES[id]; }

/* ═══════════════════════════════════════════════════════════════
   МАРШРУТ 2 — «Далеко від дому»
   ═══════════════════════════════════════════════════════════════ */

PASSAGES['heb13.5'] = {
  id: 'heb13.5',
  refUk: 'До євреїв 13:5–6',
  refEn: 'Hebrews 13:5–6',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 5, text: 'Будьте життям не грошолюбні, задовольняйтеся тим, що маєте. Сам бо сказав: Я тебе не покину, ані не відступлюся від тебе!' },
      { n: 6, text: 'Тому то ми сміливо говоримо: Господь мені помічник, і я не злякаюсь нікого: що зробить людина мені?' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-09-19' },
      { source: 'wordproject.org — український Огієнко', date: '2026-09-19' },
    ],
    verifiedNote: 'Обидва джерела дали ідентичний текст, символ у символ.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 5, text: 'Keep your lives free from the love of money and be content with what you have, for God has said: “Never will I leave you, never will I forsake you.”' },
      { n: 6, text: 'So we say with confidence: “The Lord is my helper; I will not be afraid. What can man do to me?”' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Hebrews 13', date: '2026-09-19' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Перша половина вірша — про гроші, і це не випадкова сусідка. Лист написаний людям, які втратили майно й опинилися без опори; у них не лишилося ні дому, ні статків, ні впевненості в завтрашньому дні. Обіцянка «не покину» стоїть саме тут, поруч із порожнім гаманцем, а не серед благополуччя.',
    caution: 'Тут не сказано, що самотність — це неправда чи що її не буде. Сказано інше: що присутність не залежить від того, чи ти її зараз відчуваєш.',
  },
};

PASSAGES['psa67.7'] = {
  id: 'psa67.7',
  refUk: 'Псалом 68:7',
  refEn: 'Psalm 68:6',
  numbering: 'В англійських Бібліях це Псалом 68:6 — там надписання псалма не рахують окремим віршем. У частині українських видань цей псалом має номер 67.',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 7, text: 'Бог самітних уводить до дому, витягує в’язнів з кайданів, тільки відступники мешкати будуть у спаленій сонцем землі!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-09-19' },
      { source: 'wordproject.org — український Огієнко', date: '2026-09-19' },
    ],
    verifiedNote: 'Текст ідентичний в обох джерелах. Знову розбіжність у НОМЕРІ псалма, як і з Псалмом 26 (27): bible.com друкує «ПСАЛОМ 67 (68)» — септуагінтна нумерація з масоретською в дужках, wordproject подає той самий текст як Псалом 68. Номер вірша в обох — 7. В англійських перекладах це Псалом 68, вірш 6: там інакше рахується надписання. Тому показані обидва номери.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 6, text: 'God settles the lonely in families; He leads the prisoners out to prosperity, but the rebellious dwell in a sun-scorched land.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Psalm 68', date: '2026-09-19' }],
    verifiedNote: 'Звірено дослівно. Український вірш 7 = англійський вірш 6.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: '«Самітні» тут — не просто люди в поганому настрої. У мові оригіналу це ті, хто лишився без роду: без сім’ї, без клану, без тих, хто за тебе заступиться. У стародавньому світі це означало не смуток, а беззахисність. І сказано не «Бог утішає самітних», а «уводить до дому» — тобто дає їм те, чого бракує: своїх людей.',
    caution: 'Вірш закінчується різко — згадкою про відступників і спалену сонцем землю. Ми не прибрали цього рядка, хоч він і не про нашу тему: показувати половину вірша, а другу ховати, було б нечесно. Псалми часто такі: втіха й суд в одному реченні.',
  },
};

PASSAGES['psa41.1-4'] = {
  id: 'psa41.1-4',
  refUk: 'Псалом 42:1, 3–4',
  refEn: 'Psalm 42:1, 3–4',
  numbering: 'У частині українських видань це Псалом 41, а рядки мають номери 2, 4 і 5 — там надписання псалма рахують за вірш 1.',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 1, text: 'Як лине той олень до водних потоків, так лине до Тебе, о Боже, душа моя,' },
      { n: 3, text: 'Сльоза моя стала для мене поживою вдень та вночі, коли кажуть мені цілий день: Де твій Бог?' },
      { n: 4, text: 'Як про це пригадаю, то душу свою виливаю, як я многолюдді ходив, і водив їх до Божого дому, із голосом співу й подяки святкового натовпу...' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-09-20' },
      { source: 'wordproject.org — український Огієнко', date: '2026-09-20' },
    ],
    verifiedNote: 'Текст ідентичний в обох джерелах. Але тут розбіжність складніша за попередні: різняться не лише номери ПСАЛМА, а й номери ВІРШІВ. bible.com друкує «ПСАЛОМ 41 (42)» і рахує надписання як вірш 1, тому наші рядки там — 2, 4 і 5. wordproject подає це як Псалом 42 і починає відлік із самого тексту, тому ті самі рядки — 1, 3 і 4. Англійські переклади рахують як wordproject. Ми взяли нумерацію, що збігається з англійською, і в посиланні показали обидві: інакше людина відкриє свою Біблію й не знайде рядка. Слова «як я многолюдді ходив» наведені точно як надруковано — прийменник відсутній в обох джерелах, тож це текст видання, а не наша помилка.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 1, text: 'As the deer pants for streams of water, so my soul longs after You, O God.' },
      { n: 3, text: 'My tears have been my food both day and night, while men ask me all day long, “Where is your God?”' },
      { n: 4, text: 'These things come to mind as I pour out my soul: how I walked with the multitude, leading the festive procession to the house of God with shouts of joy and praise.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Psalm 42', date: '2026-09-20' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Це писала людина далеко від дому. Не в пригніченому настрої — фізично не там, де лишилося все своє. Найточніший рядок тут третій: найбільше болить не сама відсутність, а спогад про те, як було. Людина згадує, як ішла в натовпі до храму — зі співом, зі своїми — і саме від цього спогаду «виливає душу». Туга за домом майже завжди приходить не порожнечею, а згадкою про повноту.',
    caution: 'Псалом не закінчується розрадою й не дає поради. Він просто називає стан і ставить питання, на яке в тексті немає відповіді.',
  },
};

PASSAGES['exo2.22'] = {
  id: 'exo2.22',
  refUk: 'Вихід 2:22',
  refEn: 'Exodus 2:22',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 22, text: 'І породила вона сина, а він назвав ім’я йому: Ґершом, бо сказав: Я став приходьком у чужому краї.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-09-20' },
      { source: 'wordproject.org — український Огієнко', date: '2026-09-20' },
    ],
    verifiedNote: 'Обидва джерела дали ідентичний текст.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 22, text: 'And she gave birth to a son, and Moses named him Gershom, saying, “I have become a foreigner in a foreign land.”' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Exodus 2', date: '2026-09-20' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Мойсей утік із Єгипту й прожив у Мідіяні сорок років — одружився, працював, ростив дітей. І назвав первістка іменем, яке щодня нагадувало: я тут чужий. Не «ми влаштувалися», не «все добре» — а «я став приходьком». Людина може прожити на новому місці півжиття й досі носити це в собі. Текст не вважає це слабкістю й не пропонує з цим боротися.',
    caution: 'Це не обіцянка, а констатація. Історія Мойсея закінчилася поверненням, але з тексту цього ще не видно — і ми не робимо вигляду, що видно.',
  },
};

PASSAGES['ecc4.9-10'] = {
  id: 'ecc4.9-10',
  refUk: 'Екклезіяста 4:9–10',
  refEn: 'Ecclesiastes 4:9–10',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 9, text: 'Краще двом, як одному, бо мають хорошу заплату за труд свій,' },
      { n: 10, text: 'і якби вони впали, підійме одне свого друга! Та горе одному, як він упаде, й нема другого, щоб підвести його...' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-09-20' },
      { source: 'wordproject.org — український Огієнко', date: '2026-09-20' },
    ],
    verifiedNote: 'Обидва джерела дали ідентичний текст.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 9, text: 'Two are better than one, because they have a good return for their labor.' },
      { n: 10, text: 'For if one falls down, his companion can lift him up; but pity the one who falls without another to help him up!' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Ecclesiastes 4', date: '2026-09-20' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Екклезіяст — найтверезіша книга Біблії, вона рідко втішає. І саме тому цей рядок вагомий: тут не сказано «удвох приємніше». Сказано практичне — той, хто впаде сам, лишиться лежати. Це не про дружбу як прикрасу життя, а про те, що людині без інших людей фізично важче встати.',
    caution: 'Текст не каже, як знайти цю другу людину. Він лише називає ціну її відсутності.',
  },
};

PASSAGES['lev19.33-34'] = {
  id: 'lev19.33-34',
  refUk: 'Левит 19:33–34',
  refEn: 'Leviticus 19:33–34',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 33, text: 'А коли мешкатиме з тобою приходько в вашім Краї, то не будете гнобити його.' },
      { n: 34, text: 'Як тубілець із вас буде для вас приходько, що мешкає з вами, і ти будеш любити його, як самого себе, бо приходьки були ви в єгипетськім краї. Я Господь, Бог ваш!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-09-20' },
      { source: 'wordproject.org — український Огієнко', date: '2026-09-20' },
    ],
    verifiedNote: 'Обидва джерела дали ідентичний текст. Перший витяг із bible.com обірвався на «в єгипетськім краї» — повторна перевірка показала, що вірш закінчується словами «Я Господь, Бог ваш!», як і в wordproject.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 33, text: 'When a foreigner resides with you in your land, you must not oppress him.' },
      { n: 34, text: 'You must treat the foreigner living among you as native-born and love him as yourself, for you were foreigners in the land of Egypt. I am the LORD your God.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Leviticus 19', date: '2026-09-20' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Підстава тут не в доброті, а в пам’яті: «бо приходьки були ви в єгипетськім краї». Тобто ти маєш що сказати новому не тому, що ти кращий, а тому, що ти був на його місці й пам’ятаєш, як воно. Це найпряміша відповідь на питання, навіщо взагалі розповідати комусь про свою самотність.',
    caution: 'Закон говорить до народу, а не до окремої людини, і це не порада психолога. Ми беремо звідси одну думку — про пам’ять як підставу — і не видаємо її за все, що в цьому тексті є.',
  },
};

PASSAGES['heb11.13-16'] = {
  id: 'heb11.13-16',
  refUk: 'До євреїв 11:13–16',
  refEn: 'Hebrews 11:13–16',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 13, text: 'Усі вони повмирали за вірою, не одержавши обітниць, але здалека бачили їх, і повітали, і вірували в них, та визнавали, що вони на землі чужаниці й приходьки.' },
      { n: 14, text: 'Бо ті, що говорять таке, виявляють, що шукають батьківщини.' },
      { n: 15, text: 'І коли б вони пам’ятали ту, що вийшли з неї, то мали б були час повернутись.' },
      { n: 16, text: 'Та бажають вони тепер кращої, цебто небесної, тому й Бог не соромиться їх, щоб звати Себе їхнім Богом, бо Він приготував їм місто.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-09-20' },
      { source: 'wordproject.org — український Огієнко', date: '2026-09-20' },
    ],
    verifiedNote: 'Обидва джерела дали ідентичний текст, символ у символ.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 13, text: 'All these people died in faith, without having received the things they were promised. However, they saw them and welcomed them from afar. And they acknowledged that they were strangers and exiles on the earth.' },
      { n: 14, text: 'Now those who say such things show that they are seeking a country of their own.' },
      { n: 15, text: 'If they had been thinking of the country they had left, they would have had opportunity to return.' },
      { n: 16, text: 'Instead, they were longing for a better country, a heavenly one. Therefore God is not ashamed to be called their God, for He has prepared a city for them.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Hebrews 11', date: '2026-09-20' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Тринадцятий вірш — найчесніший рядок про еміграцію в усій Біблії: люди померли, так і не отримавши обіцяного, і бачили його тільки здалека. Не «все склалося», не «вони дочекалися». І при цьому текст не називає їхнє життя невдалим. П’ятнадцятий вірш пояснює чому: вони могли повернутися — час був — і не повернулися.',
    caution: 'Тут прямо сказано, що шукана батьківщина — небесна. Ми не перетворюємо це на пораду «не сумуй за домом» і не обіцяємо, що туга мине. Текст говорить про інше: що можна жити приходьком і не вважати своє життя змарнованим.',
  },
};

/* ═══════════════════════════════════════════════════════════════
   МАРШРУТ 3 — «Хто я, коли всі попереду»
   Усі сім звірено 20.09.2026 проти двох незалежних українських
   видань Огієнка і BSB. Два псалми знову під різними номерами —
   це вже п'ятий і шостий випадок розходження.
   ═══════════════════════════════════════════════════════════════ */

PASSAGES['2co10.12'] = {
  id: '2co10.12',
  refUk: '2 до коринтян 10:12',
  refEn: '2 Corinthians 10:12',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 12, text: 'Бо не сміємо вважати себе чи рівняти до інших, що самі себе хвалять, вони нерозумно самі себе міряють собою, і рівняють з собою себе.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-20' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-20' },
    ],
    verifiedNote: 'Обидва джерела дають вірш слово в слово однаково.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 12, text: 'We do not dare to classify or compare ourselves with some who commend themselves. When they measure themselves by themselves and compare themselves with themselves, they show their ignorance.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — 2 Corinthians 10', date: '2026-09-20' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Павло пише це про своїх опонентів у Коринті — людей, які складали рейтинг апостолів і в ньому ж перемагали. Механіка, яку він описує, не застаріла ні на день: сам обираєш, з ким рівнятися, сам призначаєш, що рахувати, і сам оголошуєш результат. Слово «нерозумно» тут не образа, а діагноз: міряти себе собою — це вимірювання, яке нічого не вимірює.',
    caution: 'Це не заборона помічати, що хтось робить щось краще за тебе. Порівняння буває корисним — воно показує, чого варто навчитися. Текст про інше: коли чуже життя стає мірилом твого, ти не дізнаєшся про себе нічого.',
  },
};

PASSAGES['psa72.2-3'] = {
  id: 'psa72.2-3',
  refUk: 'Псалом 73:2–3',
  refEn: 'Psalm 73:2–3',
  numbering: 'У частині українських видань цей псалом має номер 72.',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 2, text: 'А я, мало не послизнулися ноги мої, мало не посковзнулися стопи мої,' },
      { n: 3, text: 'бо лихим я завидував, бачивши спокій безбожних,' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, UBIO — «КНИГА ТРЕТЯ / ПСАЛОМ 72 (73)»', date: '2026-09-20' },
      { source: 'wordproject.org — Псалом 73', date: '2026-09-20' },
    ],
    verifiedNote: 'П\'ятий випадок розходження нумерації: bible.com друкує «ПСАЛОМ 72 (73)», wordproject і only.bible подають той самий текст як Псалом 73. Номери ВІРШІВ цього разу збігаються в обох виданнях — надписання «Псалом Асафів» не рахується окремим віршем ніде. Показані обидва номери псалма.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 2, text: 'But as for me, my feet had almost stumbled; my steps had nearly slipped.' },
      { n: 3, text: 'For I envied the arrogant when I saw the prosperity of the wicked.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Psalm 73', date: '2026-09-20' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Кома в кінці третього вірша стоїть тому, що речення триває далі: у вірші 4 автор перелічує, чому саме життя безбожних здавалося йому кращим. Ми не обриваємо думку, а показуємо її початок — той рідкісний момент, коли людина в Писанні прямо зізнається в заздрості й не виправдовується. «Мало не послизнулися ноги мої» — це про те, наскільки близько він підійшов до того, щоб усе покинути.',
    caution: 'Текст не каже, що заздрість — дрібниця, і не каже, що вона робить людину поганою. Він робить третє: називає її вголос. Далі в псалмі автор змінює думку, але не тому, що йому наказали, а тому, що побачив ширше. Ми не перестрибуємо цей шлях.',
  },
};

PASSAGES['gal6.4-5'] = {
  id: 'gal6.4-5',
  refUk: 'До галатів 6:4–5',
  refEn: 'Galatians 6:4–5',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 4, text: 'Нехай кожен досліджує діло своє, і тоді матиме тільки в собі похвалу, а не в іншому!' },
      { n: 5, text: 'Бо кожен нестиме свій власний тягар!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-20' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-20' },
    ],
    verifiedNote: 'Обидва джерела збігаються дослівно, включно зі знаками оклику в кінці обох віршів.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 4, text: 'Each one should test his own work. Then he will have reason to boast in himself alone, and not in someone else.' },
      { n: 5, text: 'For each one should carry his own load.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Galatians 6', date: '2026-09-20' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: '«Досліджує діло своє» — тут дієслово перевірки, не самобичування. Павло пропонує заміну: замість питання «краще я чи він» — питання «чи це справді моя робота і чи добре я її зробив». Друге питання має відповідь, перше не має. А вірш 5 додає те, через що ця заміна взагалі можлива: тягар у кожного власний, тож і мірка власна.',
    caution: 'Вірш 5 легко прочитати як «розбирайся сам, ніхто тобі не допоможе». Це протилежне до того, що Павло каже двома рядками вище, у вірші 2: «Носіть тягарі один одного». Своя мірка — так. Сам на самоті — ні.',
  },
};

PASSAGES['1sa16.7'] = {
  id: '1sa16.7',
  refUk: 'І Самуїлова 16:7',
  refEn: '1 Samuel 16:7',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 7, text: 'Та Господь сказав Самуїлові: Не дивись на обличчя його та на високість зросту його, бо Я відкинув його Собі! Бо Бог бачить не те, що бачить людина: чоловік бо дивиться на лице, а Господь дивиться на серце.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-20' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-20' },
    ],
    verifiedNote: 'Обидва джерела дають вірш слово в слово однаково.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 7, text: 'But the LORD said to Samuel, "Do not consider his appearance or height, for I have rejected him; the LORD does not see as man does. For man sees the outward appearance, but the LORD sees the heart."' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — 1 Samuel 16', date: '2026-09-20' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Сцена конкретна: Самуїл прийшов обирати царя й побачив старшого сина — високого, показного, очевидного кандидата. І помилився. Причому помилився пророк, а не випадкова людина. Давида в цей момент навіть не покликали з поля: він не був у списку. Текст описує не мораль, а реальний збій: те, що видно, і те, що є, — різні речі.',
    caution: 'Це не означає, що зовнішнє не має значення взагалі, і не дає права зневажати тих, у кого все видно. Текст про обмеженість погляду — включно з твоїм власним поглядом на себе.',
  },
};

PASSAGES['jhn21.21-22'] = {
  id: 'jhn21.21-22',
  refUk: 'Від Івана 21:21–22',
  refEn: 'John 21:21–22',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 21, text: 'Петро, як побачив того, говорить Ісусові: Господи, цей же що?' },
      { n: 22, text: 'Промовляє до нього Ісус: Якщо Я схотів, щоб він позостався, аж поки прийду, що до того тобі? Ти йди за Мною!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-20' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-20' },
    ],
    verifiedNote: 'Вірш 22 звірено двічі й повністю, разом із «Ти йди за Мною!» в кінці: при першому зверненні два джерела показали різні половини вірша, тож текст перевірено ще раз до останнього знака.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 21, text: 'When Peter saw him, he asked, "Lord, what about him?"' },
      { n: 22, text: 'Jesus answered, "If I want him to remain until I return, what is that to you? You follow Me!"' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — John 21', date: '2026-09-20' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Контекст різкий: за кілька хвилин до цього Ісус сказав Петрові, як той помре. І перше, що Петро робить, — озирається на іншого учня й питає: «а цей що?». Питання не богословське, а дуже людське: чи мені дісталося гірше, ніж йому. Відповідь не пояснює й не втішає, вона просто відмовляється відповідати — і повертає розмову до єдиного, що в руках Петра.',
    caution: 'Це не про байдужість до інших і не про «займайся своїми справами». Той самий Петро потім усе життя відповідає за інших людей. Різниця в тому, з чого починати: не з чужої дороги, а зі своєї.',
  },
};

PASSAGES['rom12.4-5'] = {
  id: 'rom12.4-5',
  refUk: 'До римлян 12:4–5',
  refEn: 'Romans 12:4–5',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 4, text: 'Бо як в однім тілі маємо багато членів, а всі члени мають не однакове діяння,' },
      { n: 5, text: 'так багато нас є одне тіло в Христі, а зосібна ми один одному члени.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-20' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-20' },
    ],
    verifiedNote: 'Узято саме вірші 4–5. Вірш 6 («І ми маємо різні дари…») обривається комою й переходить у перелік, тож цитувати його окремо означало б показати уламок речення.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 4, text: 'Just as each of us has one body with many members, and not all members have the same function,' },
      { n: 5, text: 'so in Christ we who are many are one body, and each member belongs to one another.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Romans 12', date: '2026-09-20' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Образ тіла Павло бере не для краси. Він відповідає на дуже практичне питання громади: хто з нас важливіший. Відповідь у тому, що питання поставлене неправильно — «не однакове діяння» означає, що порівнювати нема за чим. Наступний вірш продовжує цю думку переліком різних дарів.',
    caution: 'Цей образ не скасовує того, що людей справді оцінюють — на роботі, у навчанні, скрізь. Він не про те, як влаштований світ, а про те, звідки брати відповідь на питання «чого я вартий».',
  },
};

PASSAGES['psa138.13-16'] = {
  id: 'psa138.13-16',
  refUk: 'Псалом 139:13–16',
  refEn: 'Psalm 139:13–16',
  numbering: 'У частині українських видань цей псалом має номер 138.',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 13, text: 'Бо Ти вчинив нирки мої, Ти виткав мене в утробі матері моєї,' },
      { n: 14, text: 'Прославляю Тебе, що я дивно утворений! Дивні діла Твої, і душа моя відає вельми про це!' },
      { n: 15, text: 'і кості мої не сховались від Тебе, бо я вчинений був в укритті, я витканий був у глибинах землі!' },
      { n: 16, text: 'Мого зародка бачили очі Твої, і до книги Твоєї записані всі мої члени та дні, що в них були вчинені, коли жодного з них не було...' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, UBIO — «ПСАЛОМ 138 (139)»', date: '2026-09-20' },
      { source: 'wordproject.org — Псалом 139', date: '2026-09-20' },
    ],
    verifiedNote: 'Шостий випадок розходження нумерації: bible.com друкує «ПСАЛОМ 138 (139)», wordproject подає той самий текст як Псалом 139. Номери віршів збігаються. Три крапки в кінці вірша 16 стоять у обох виданнях — це не обрив цитати.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 13, text: 'For You formed my inmost being; You knit me together in my mother’s womb.' },
      { n: 14, text: 'I praise You, for I am fearfully and wonderfully made. Marvelous are Your works, and I know this very well.' },
      { n: 15, text: 'My frame was not hidden from You when I was made in secret, when I was woven together in the depths of the earth.' },
      { n: 16, text: 'Your eyes saw my unformed body; all my days were written in Your book and ordained for me before one of them came to be.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Psalm 139', date: '2026-09-20' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: '«Виткав» — це про роботу, яка робиться довго й уважно, нитка за ниткою. Псалом відповідає на питання «хто я» без жодного порівняння з кимось: тут немає ні кращих, ні гірших, є тільки те, що людина зроблена, а не випадково трапилася. Три крапки в кінці — не обрив: так надруковано в обох виданнях.',
    caution: 'Це не обіцянка, що ти будеш собою задоволений, і не відповідь на питання, чого ти досяг. Псалом говорить не про досягнення взагалі — він про те, що твоя цінність не з них починається.',
  },
};

/* ═══════════════════════════════════════════════════════════════
   МАРШРУТ 4 — «Помітити, що вже є»
   Звірено 21.09.2026 проти двох незалежних українських видань
   Огієнка і BSB. Три псалми — знову під різними номерами.
   ═══════════════════════════════════════════════════════════════ */

PASSAGES['psa117.24'] = {
  id: 'psa117.24',
  refUk: 'Псалом 118:24',
  refEn: 'Psalm 118:24',
  numbering: 'У частині українських видань цей псалом має номер 117.',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 24, text: 'Це день, що його створив Господь, радіймо та тішмося в нім!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, UBIO — «ПСАЛОМ 117 (118)»', date: '2026-09-21' },
      { source: 'wordproject.org — Псалом 118', date: '2026-09-21' },
    ],
    verifiedNote: 'Розходження нумерації: bible.com друкує «ПСАЛОМ 117 (118)», wordproject — Псалом 118. Номер вірша збігається. Показані обидва номери.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 24, text: 'This is the day that the LORD has made; we will rejoice and be glad in it.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Psalm 118', date: '2026-09-21' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Рядок співають на свята, і від того він звучить як гасло. Але «цей день» у псалмі — не якийсь особливий день, а той, що настав. Уся сила фрази в тому, що вона не чекає кращого дня для радості: радіти пропонується в цьому, який уже є, з усім, що в ньому.',
    caution: 'Це не наказ бути в доброму гуморі й не докір тому, кому сьогодні важко. Радіти дню й радіти всьому, що в ньому відбувається, — різні речі, і текст каже перше.',
  },
};

PASSAGES['psa102.2'] = {
  id: 'psa102.2',
  refUk: 'Псалом 103:2',
  refEn: 'Psalm 103:2',
  numbering: 'У частині українських видань цей псалом має номер 102.',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 2, text: 'Благослови, душе моя, Господа, і не забувай за всі добродійства Його!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, UBIO — «ПСАЛОМ 102 (103)»', date: '2026-09-21' },
      { source: 'wordproject.org — Псалом 103', date: '2026-09-21' },
    ],
    verifiedNote: 'Розходження нумерації: bible.com — «ПСАЛОМ 102 (103)», wordproject — Псалом 103. Узято саме вірш 2. Вірш 3 говорить про зцілення недуг; ми не цитуємо його в уроці, щоб рядок не прочитався як обіцянка зцілення — застосунок такого не обіцяє.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 2, text: 'Bless the LORD, O my soul, and do not forget all His kind deeds—' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Psalm 103', date: '2026-09-21' }],
    verifiedNote: 'Звірено дослівно. Тире в кінці стоїть тому, що речення триває у вірші 3.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: '«Не забувай» — тут головне слово. Псалом не вмовляє відчути вдячність і не пояснює, за що саме треба дякувати. Він виходить з того, що добре вже сталося, просто випало з пам’яті. Забування описане як звичайна річ, а не як провина.',
    caution: 'Далі в псалмі йде рядок про зцілення недуг. Ми його не цитуємо й нічого подібного не обіцяємо: застосунок не лікує й не гарантує жодного результату, крім того, що ти скажеш своє речення англійською.',
  },
};

PASSAGES['ecc3.12-13'] = {
  id: 'ecc3.12-13',
  refUk: 'Екклезіяста 3:12–13',
  refEn: 'Ecclesiastes 3:12–13',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 12, text: 'Я знаю, немає нічого в них кращого, як тільки радіти й робити добро у своєму житті.' },
      { n: 13, text: 'І отож, як котрий чоловік їсть та п’є і в усім своїм труді радіє добром, це дар Божий!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-21' },
      { source: 'wordproject.org — Еклесіяст 3', date: '2026-09-21' },
    ],
    verifiedNote: 'Обидва джерела збігаються дослівно.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 12, text: 'I know that there is nothing better for them than to rejoice and do good while they live,' },
      { n: 13, text: 'and also that every man should eat and drink and find satisfaction in all his labor—this is the gift of God.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Ecclesiastes 3', date: '2026-09-21' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Екклезіяст — найтверезіша книга Біблії, і тим вагоміше, що саме вона називає їжу, питво й роботу даром. Не досягнення, не подію, не мить щастя, а буденне: поїв, попрацював, і в цьому було добре. Тут немає жодного слова про особливі обставини.',
    caution: 'Це не заклик задовольнятися малим і не порада не прагнути більшого. Книга взагалі не про те, скільки в людини є, — вона про те, що помічене й непомічене однаково прожите.',
  },
};

PASSAGES['1th5.16-18'] = {
  id: '1th5.16-18',
  refUk: 'І до солунян 5:16–18',
  refEn: '1 Thessalonians 5:16–18',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 16, text: 'Завжди радійте!' },
      { n: 17, text: 'Безперестанку моліться!' },
      { n: 18, text: 'Подяку складайте за все, бо така Божа воля про вас у Христі Ісусі.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-21' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-21' },
    ],
    verifiedNote: 'Обидва джерела збігаються дослівно, включно зі знаками оклику у віршах 16 і 17.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 16, text: 'Rejoice at all times.' },
      { n: 17, text: 'Pray without ceasing.' },
      { n: 18, text: 'Give thanks in every circumstance, for this is God’s will for you in Christ Jesus.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — 1 Thessalonians 5', date: '2026-09-21' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Три найкоротші речення в усьому Павловому листуванні, і найважче виконувані. Варто помітити різницю: сказано «подяку складайте ЗА ВСЕ», а не «за все дякуйте як за добре». Українське «за все» і англійське «in every circumstance» розходяться: друге ближче до «в усіх обставинах», тобто не замість горя, а всередині нього.',
    caution: 'Цей рядок часто кидають людині в біді як вимогу бути вдячною за саму біду. Текст цього не каже, і ми так його не подаємо. Дякувати всередині важкого — не те саме, що називати важке добрим.',
  },
};

PASSAGES['luk17.15-16'] = {
  id: 'luk17.15-16',
  refUk: 'Від Луки 17:15–16',
  refEn: 'Luke 17:15–16',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 15, text: 'І один же з них, як побачив, що видужав, то вернувся, і почав гучним голосом славити Бога.' },
      { n: 16, text: 'І припав він обличчям до ніг Його, складаючи дяку Йому. А то самарянин був...' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-21' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-21' },
    ],
    verifiedNote: 'Три крапки в кінці вірша 16 стоять в обох виданнях — це не обрив цитати.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 15, text: 'When one of them saw that he was healed, he came back, praising God in a loud voice.' },
      { n: 16, text: 'He fell facedown at Jesus’ feet in thanksgiving to Him—and he was a Samaritan.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Luke 17', date: '2026-09-21' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Зцілилися десятеро, повернувся один. Решта дев’ятеро не зробили нічого поганого: вони пішли туди, куди їм і сказали йти. Різниця не в тому, що хтось був вдячний у душі, а хтось ні, — різниця в тому, що один розвернувся й пішов назад. Подяка тут — дія, яка коштує часу й дороги.',
    caution: 'Історія про зцілення, але урок не обіцяє зцілення й не про нього. Ми беремо з неї одне: вдячність, не сказана вголос тому, кому вона адресована, лишається невідомою.',
  },
};

PASSAGES['jas1.17'] = {
  id: 'jas1.17',
  refUk: 'Якова 1:17',
  refEn: 'James 1:17',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 17, text: 'Усяке добре давання та дар досконалий походить згори від Отця світил, що в Нього нема переміни чи тіні відміни.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-21' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-21' },
    ],
    verifiedNote: 'Обидва джерела дають вірш слово в слово однаково.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 17, text: 'Every good and perfect gift is from above, coming down from the Father of the heavenly lights, with whom there is no change or shifting shadow.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — James 1', date: '2026-09-21' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: '«Тінь відміни» — образ із астрономії: світила рухаються, і тінь від них зміщується. Яків каже, що джерело доброго так не робить. Для сьогоднішнього дня важливе інше: якщо добре приходить згори, то людина, через яку воно прийшло, не стає менш важливою — навпаки, вона в цьому брала участь, і про це можна їй сказати.',
    caution: 'Текст не пояснює, чому в одних життя легше, ніж в інших, і ми не будемо вдавати, що пояснює. Він про походження доброго, а не про його розподіл.',
  },
};

PASSAGES['psa125.1-3'] = {
  id: 'psa125.1-3',
  refUk: 'Псалом 126:1–3',
  refEn: 'Psalm 126:1–3',
  numbering: 'У частині українських видань цей псалом має номер 125.',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 1, text: 'Пісня прочан. Як вертався Господь із полоном Сіону, то були ми немов би у сні...' },
      { n: 2, text: 'Наші уста тоді були повні веселощів, а язик наш співання! Казали тоді між народами: Велике вчинив Господь з ними!' },
      { n: 3, text: 'Велике вчинив Господь з нами, були радісні ми!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, UBIO — «ПСАЛОМ 125 (126)»', date: '2026-09-21' },
      { source: 'only.bible — Псалом 126', date: '2026-09-21' },
      { source: 'wordproject.org — Псалом 126', date: '2026-09-21' },
    ],
    verifiedNote: 'Розходження нумерації: bible.com — «ПСАЛОМ 125 (126)», решта — Псалом 126. Окремо звірено одну літеру: одне відтворення тексту дало «вертася», два інші — «вертався». Узято «вертався» як форму, підтверджену двома джерелами з трьох. Три крапки в кінці вірша 1 стоять у виданні.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 1, text: 'When the LORD restored the captives of Zion, we were like dreamers.' },
      { n: 2, text: 'Then our mouths were filled with laughter, our tongues with shouts of joy. Then it was said among the nations, “The LORD has done great things for them.”' },
      { n: 3, text: 'The LORD has done great things for us; we are filled with joy.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Psalm 126', date: '2026-09-21' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Псалом написаний після повернення з полону — тобто радість тут стоїть одразу після дуже довгого важкого. «Немов би у сні» точно описує стан, коли добре вже сталося, а повірити ще не встиг. І далі в псалмі йде прохання повернути решту: радість не скасувала того, що не все ще добре.',
    caution: 'Це не обіцянка, що все важке закінчиться. Псалом не пояснює, чому полон узагалі був, і ми не будемо. Він про те, як звучить людина, коли після довгого важкого щось нарешті зрушило.',
  },
};

/* ═══════════════════════════════════════════════════════════════
   МАРШРУТ 5 — «Те, що я роблю»
   Звірено 21.09.2026 проти двох незалежних українських видань
   Огієнка і BSB.
   ═══════════════════════════════════════════════════════════════ */

PASSAGES['gen2.15'] = {
  id: 'gen2.15',
  refUk: 'Буття 2:15',
  refEn: 'Genesis 2:15',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 15, text: 'І взяв Господь Бог людину, і в еденському раї вмістив був її, щоб порала його та його доглядала.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-21' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-21' },
    ],
    verifiedNote: 'Обидва джерела дають вірш слово в слово однаково.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 15, text: 'Then the LORD God took the man and placed him in the Garden of Eden to cultivate and keep it.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Genesis 2', date: '2026-09-21' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Важливо, де цей рядок стоїть: до всього поганого, що станеться далі. Робота тут не покарання й не наслідок провини — вона частина того, як усе було задумане від початку. «Порала та доглядала» — два дієслова про догляд, а не про здобич.',
    caution: 'Це не означає, що будь-яка робота добра й що з поганої не треба йти. Текст говорить про працю взагалі, а не про конкретне місце, де ти сидиш зараз.',
  },
};

PASSAGES['pro16.3'] = {
  id: 'pro16.3',
  refUk: 'Приповістей 16:3',
  refEn: 'Proverbs 16:3',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 3, text: 'Поклади свої чини на Господа, і будуть поставлені міцно думки твої.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-21' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-21' },
    ],
    verifiedNote: 'Обидва джерела збігаються дослівно.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 3, text: 'Commit your works to the LORD and your plans will be achieved.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Proverbs 16', date: '2026-09-21' }],
    verifiedNote: 'Звірено дослівно. Українське «будуть поставлені міцно думки твої» і англійське «your plans will be achieved» розходяться відтінком: перше про стійкість задуму, друге про його здійснення.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Приповість описує послідовність: спершу покласти, потім стане міцно. Не навпаки. Українське «поставлені міцно» ближче до того, що задум перестає хитатися, ніж до того, що він неодмінно здійсниться — і це чесніша обіцянка, ніж гарантія успіху.',
    caution: 'Цей рядок часто цитують як формулу: доручи Богові — і вийде, як ти хотів. Ми так його не подаємо. Застосунок не обіцяє ні успіху, ні грошей, ні результату.',
  },
};

PASSAGES['ecc9.10'] = {
  id: 'ecc9.10',
  refUk: 'Екклезіяста 9:10',
  refEn: 'Ecclesiastes 9:10',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 10, text: 'Все, що всилі чинити рука твоя, теє роби, бо немає в шеолі, куди ти йдеш, ні роботи, ні роздуму, ані знання, ані мудрости!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-21' },
      { source: 'wordproject.org — Еклесіяст 9', date: '2026-09-21' },
    ],
    verifiedNote: 'Обидва джерела дають вірш однаково, включно з написанням «всилі» окремо від «що».',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 10, text: 'Whatever you find to do with your hands, do it with all your might, for in Sheol, where you are going, there is no work or planning or knowledge or wisdom.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Ecclesiastes 9', date: '2026-09-21' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Друга половина вірша різка, і саме вона тримає першу: роби, бо часу обмежено. Екклезіяст не підбадьорює — він нагадує про кінець і з цього робить висновок на користь роботи, а не проти неї. «Що в силі рука твоя» означає: те, що справді можеш, а не те, що мав би вміти.',
    caution: 'Це не заклик працювати на знос і не виправдання для того, щоб не відпочивати. Далі в тій самій книзі сказано про їжу, питво й спокій як про дар.',
  },
};

PASSAGES['exo35.30-35'] = {
  id: 'exo35.30-35',
  refUk: 'Вихід 35:30, 35',
  refEn: 'Exodus 35:30, 35',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 30, text: 'І сказав Мойсей до Ізраїлевих синів: Дивіться, Господь назвав на ім’я Бецал’їла, сина Урієвого, сина Хура, Юдиного роду.' },
      { n: 35, text: 'Він наповнив їх мудрістю серця, щоб робили вони всяку роботу обрібника, і мистця, і гаптівника в блакиті, і в пурпурі, і в червені, і в віссоні, і ткача, що роблять усяку роботу й задумують мистецькі речі.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-21' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-21' },
    ],
    verifiedNote: 'Узято саме вірші 30 і 35. Вірш 31 навмисно пропущено: два видання дали його різної довжини (одне обриває на «до всякої роботи», друге продовжує переліком матеріалів), і замість того щоб вибирати навмання, взято лише ті вірші, які збіглися дослівно в обох.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 30, text: 'Then Moses said to the Israelites, “See, the LORD has called by name Bezalel son of Uri, the son of Hur, of the tribe of Judah.”' },
      { n: 35, text: 'He has filled them with skill to do all kinds of work as engravers, designers, embroiderers in blue, purple, and scarlet yarn and fine linen, and as weavers—as artistic designers of every kind of craft.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Exodus 35', date: '2026-09-21' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Єдине місце в Писанні, де людину названо на ім’я саме за ремесло. Бецалел не пророк і не цар — він робить речі руками: різьблення, ткацтво, гаптування. І перелік у тридцять п’ятому вірші навмисно докладний, аж до кольорів ниток: текст не узагальнює «всяка праця свята», він перелічує конкретні вміння.',
    caution: 'З цього не випливає, що кожен має знайти «своє покликання» й що без нього життя неповне. Текст говорить про конкретних людей і конкретну роботу, а не про правило для всіх.',
  },
};

PASSAGES['col3.23-24'] = {
  id: 'col3.23-24',
  refUk: 'До колосян 3:23–24',
  refEn: 'Colossians 3:23–24',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 23, text: 'І все, що тільки чините, робіть від душі, немов Господеві, а не людям!' },
      { n: 24, text: 'Знайте, що від Господа приймете в нагороду спадщину, бо служите ви Господеві Христові.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-21' },
      { source: 'wordproject.org — До колосян 3', date: '2026-09-21' },
    ],
    verifiedNote: 'Обидва джерела збігаються дослівно.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 23, text: 'Whatever you do, work at it with your whole being, as for the Lord and not for men,' },
      { n: 24, text: 'because you know that you will receive an inheritance from the Lord as your reward. It is the Lord Christ you are serving.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Colossians 3', date: '2026-09-21' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Написано людям, які здебільшого не обирали своєї роботи — серед перших читачів були раби. Тому «робіть від душі» тут не про улюблену справу й не про мотивацію: це про те, ким ти є всередині роботи, яку тобі не обирали. Той, хто дивиться, не є тим, заради кого робиш.',
    caution: 'Цей рядок використовували, щоб умовляти людей терпіти нестерпне. Ми так його не подаємо: він не забороняє змінювати роботу, не виправдовує експлуатації й нічого не каже про те, чи варто лишатися.',
  },
};

PASSAGES['pro22.29'] = {
  id: 'pro22.29',
  refUk: 'Приповістей 22:29',
  refEn: 'Proverbs 22:29',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 29, text: 'Ти бачив людину, моторну в занятті своїм? Вона перед царями спокійно стоятиме, та не встоїть вона перед простими.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-21' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-21' },
    ],
    verifiedNote: 'Обидва джерела дають вірш слово в слово однаково, включно з другою половиною, яку часто не цитують.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 29, text: 'Do you see a man skilled in his work? He will be stationed in the presence of kings; he will not stand before obscure men.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Proverbs 22', date: '2026-09-21' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Друга половина вірша — «та не встоїть вона перед простими» — темна й перекладачі розходяться в її розумінні; найчастіше її взагалі не цитують. Ми лишаємо її, бо викидати незручну половину вірша означає підправляти текст. Перша половина при цьому проста: вміння помітне, і воно саме відкриває двері.',
    caution: 'Це не обіцянка кар’єри й не правило «працюй добре — і тебе помітять». Приповість описує, як часто буває, а не як буде з тобою.',
  },
};

PASSAGES['luk16.10'] = {
  id: 'luk16.10',
  refUk: 'Від Луки 16:10',
  refEn: 'Luke 16:10',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 10, text: 'Хто вірний в найменшому, і в великому вірний; і хто несправедливий в найменшому, і в великому несправедливий.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-09-21' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-09-21' },
    ],
    verifiedNote: 'Обидва джерела дають вірш слово в слово однаково.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 10, text: 'Whoever is faithful with very little will also be faithful with much, and whoever is dishonest with very little will also be dishonest with much.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Luke 16', date: '2026-09-21' }],
    verifiedNote: 'Звірено дослівно, обидві половини вірша.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Речення побудоване як дзеркало: та сама фраза двічі, з протилежним знаком. Ідеться не про розмір справи, а про те, що людина в малому й у великому та сама. Для останнього дня маршруту це означає просту річ: те, як ти робиш дрібне й непомітне, і є відповідь на питання, для чого ти це робиш.',
    caution: 'Це не обіцянка, що за сумлінність у малому дадуть велике. Речення описує людину, а не винагороду.',
  },
};

/* ============================================================
   Маршрут «Те, що я досі ношу» (forgive-7) — прощення.
   Звірено 04.10.2026.

   Чого тут СВІДОМО немає: Матвія 6:14–15 («а коли ви не будете
   прощати людям, то й Отець ваш не простить вам»). Вірш правдивий
   і звірений, але поряд із мовною вправою він прочитався б як вирок
   людині, якій прощення саме зараз не дається. Застосунок не соромить
   за те, що важко. Правило те саме, що й з Псалмом 102(103):3.
   ============================================================ */

PASSAGES['eph4.31-32'] = {
  id: 'eph4.31-32',
  refUk: 'До ефесян 4:31–32',
  refEn: 'Ephesians 4:31–32',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 31, text: 'Усяке подратування, і гнів, і лютість, і крик, і лайка нехай буде взято від вас разом із усякою злобою.' },
      { n: 32, text: 'А ви один до одного будьте ласкаві, милостиві, прощаючи один одного, як і Бог через Христа вам простив!' },
    ],
    verifiedAgainst: [
      { source: 'parafia.org.ua — Біблія за Огієнком', date: '2026-10-04' },
      { source: 'wordproject.org — українська Біблія', date: '2026-10-04' },
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-10-04' },
    ],
    verifiedNote: 'Джерела розійшлися у вірші 32: bible.com дає «прощаючи один ОДНОМУ», parafia і wordproject — «прощаючи один ОДНОГО». Узято форму двох джерел із трьох. Не «виправляти назад» без третьої перевірки.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 31, text: 'Get rid of all bitterness, rage and anger, outcry and slander, along with every form of malice.' },
      { n: 32, text: 'Be kind and tenderhearted to one another, forgiving each other just as in Christ God forgave you.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Ephesians 4', date: '2026-10-04' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Павло перелічує те, що накопичується всередині, перш ніж вийде назовні: роздратування, гнів, лютість, крик, лайка. Порядок не випадковий — це сходинки однієї драбини, і внизу неї стоїть щось дрібне, на що колись не звернули уваги. «Нехай буде взято від вас» — не наказ не відчувати, а дозвіл покласти.',
    caution: 'Тут не сказано, що гнів — гріх, і не сказано, що з кривдником треба знову зблизитися. Сказано тільки, що носити це в собі не обов’язково.',
  },
};

PASSAGES['mrk11.25'] = {
  id: 'mrk11.25',
  refUk: 'Від Марка 11:25',
  refEn: 'Mark 11:25',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 25, text: 'І коли стоїте на молитві, то прощайте, як маєте що проти кого, щоб і Отець ваш Небесний пробачив вам прогріхи ваші.' },
    ],
    verifiedAgainst: [
      { source: 'wordproject.org — українська Біблія', date: '2026-10-04' },
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-10-04' },
    ],
    verifiedNote: 'Обидва джерела дають вірш слово в слово однаково.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 25, text: 'And when you stand to pray, if you hold anything against another, forgive it, so that your Father in heaven will forgive your trespasses as well.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Mark 11', date: '2026-10-04' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: '«Як маєте що проти кого» — формулювання напрочуд буденне. Не «якщо вас тяжко скривдили», а «якщо щось є». Саме це «щось» зазвичай і лежить роками: не рана, а дрібниця, яку незручно назвати вголос, бо вона здається замалою, щоб про неї говорити.',
    caution: 'Текст не каже, що прощення — це умова, за якою Бог торгується. Він каже про стан людини, яка стоїть на молитві й водночас тримає щось проти когось: одне заважає другому.',
  },
};

PASSAGES['mat18.21-22'] = {
  id: 'mat18.21-22',
  refUk: 'Від Матвія 18:21–22',
  refEn: 'Matthew 18:21–22',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 21, text: 'Петро приступив тоді та запитався Його: Господи, скільки разів брат мій може згрішити проти мене, а я маю прощати йому? Чи до семи раз?' },
      { n: 22, text: 'Ісус промовляє до нього: Не кажу тобі до семи раз, але аж до семидесяти раз по семи!' },
    ],
    verifiedAgainst: [
      { source: 'wordproject.org — українська Біблія', date: '2026-10-04' },
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-10-04' },
    ],
    verifiedNote: 'Обидва джерела дають обидва вірші слово в слово однаково.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 21, text: 'Then Peter came to Jesus and asked, "Lord, how many times shall I forgive my brother who sins against me? Up to seven times?"' },
      { n: 22, text: 'Jesus answered, "I tell you, not just seven times, but seventy-seven times!"' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Matthew 18', date: '2026-10-04' }],
    verifiedNote: 'Звірено дослівно. BSB дає «seventy-seven times»; інші англійські переклади — «seventy times seven». Грецький оригінал допускає обидва читання, і для нашої вправи це не має значення: суть у тому, що лік не ведеться.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Петро не питає, чи треба прощати. Він питає, де межа — і сам пропонує сім разів, тобто вже більше, ніж вимагав звичай його часу. Відповідь не збільшує число, а скасовує сам підрахунок. Поки людина рахує, вона ще тримає реєстр.',
    caution: 'Це не про те, що кривднику треба дозволяти кривдити далі. Безпека й межі — окрема розмова. Текст про те, що лік образ, який ведеться всередині, не захищає нікого.',
  },
};

PASSAGES['gen50.19-20'] = {
  id: 'gen50.19-20',
  refUk: 'Буття 50:19–20',
  refEn: 'Genesis 50:19–20',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 19, text: 'А Йосип промовив до них: Не бійтеся, бо хіба ж я замість Бога?' },
      { n: 20, text: 'Ви задумували були на мене зло, та Бог задумав те на добре, щоб зробити, як вийшло сьогодні, щоб заховати при житті великий народ!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-10-04' },
      { source: 'wordproject.org — українська Біблія', date: '2026-10-04' },
    ],
    verifiedNote: 'Обидва джерела дають обидва вірші слово в слово однаково. Вірш 21 не взято: він про утримання родини, і до теми дня не додає.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 19, text: 'But Joseph replied, "Do not be afraid. Am I in the place of God?' },
      { n: 20, text: 'As for you, what you intended against me for evil, God intended for good, in order to accomplish a day like this—to preserve the lives of many people.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Genesis 50', date: '2026-10-04' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Йосип говорить це братам, які продали його в рабство. Між тим днем і цим — понад двадцять років. Він не каже, що нічого не було, і не каже, що це було добре: «ви задумували зло» лишається в реченні. Він каже, що зло не стало останнім словом.',
    caution: 'Цей текст НЕ означає, що кожне зло має прихований добрий сенс, і його не можна казати людині в свіжому болі. Йосип говорить через двадцять років і про своє життя — не про чуже. Ніхто не має права сказати це за іншого.',
  },
};

PASSAGES['rom12.17-18'] = {
  id: 'rom12.17-18',
  refUk: 'До римлян 12:17–18',
  refEn: 'Romans 12:17–18',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 17, text: 'Не платіть нікому злом за зло, дбайте про добре перед усіма людьми!' },
      { n: 18, text: 'Коли можливо, якщо це залежить від вас, живіть у мирі зо всіма людьми!' },
    ],
    verifiedAgainst: [
      { source: 'wordproject.org — українська Біблія', date: '2026-10-04' },
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-10-04' },
    ],
    verifiedNote: 'Обидва джерела дають обидва вірші слово в слово однаково.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 17, text: 'Do not repay anyone evil for evil. Carefully consider what is right in the eyes of everybody.' },
      { n: 18, text: 'If it is possible on your part, live at peace with everyone.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Romans 12', date: '2026-10-04' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Найчесніше в цьому уривку — застереження всередині самої вимоги: «коли можливо, якщо це залежить від вас». Павло не обіцяє, що мир вийде завжди. Друга людина теж має волю, і на неї ти не впливаєш. Від тебе залежить тільки твоя половина.',
    caution: 'Це не заклик терпіти насильство заради миру. «Якщо це залежить від вас» прямо визнає, що бувають стосунки, де мир неможливий, і провини твоєї в цьому немає.',
  },
};

PASSAGES['col3.13'] = {
  id: 'col3.13',
  refUk: 'До колосян 3:13',
  refEn: 'Colossians 3:13',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 13, text: 'Терпіть один одного, і прощайте собі, коли б мав хто на кого оскарження. Як і Христос вам простив, робіть так і ви!' },
    ],
    verifiedAgainst: [
      { source: 'wordproject.org — українська Біблія', date: '2026-10-04' },
      { source: 'bible.com, переклад UBIO (Огієнко)', date: '2026-10-04' },
    ],
    verifiedNote: 'Обидва джерела дають вірш слово в слово однаково, включно з незвичним «прощайте собі» — це форма Огієнка, не одруківка.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 13, text: 'Bear with one another and forgive any complaint you may have against someone else. Forgive as the Lord forgave you.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Colossians 3', date: '2026-10-04' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: '«Оскарження» — слово з суду: формальна претензія, яку можна висунути. Павло визнає, що претензія може бути цілком обґрунтованою. Питання не в тому, чи маєш ти право на неї, а в тому, чи хочеш її тримати.',
    caution: 'Прощення тут не означає відновлення стосунків. Можна простити й не повертатися. Це різні рішення, і текст вимагає тільки першого.',
  },
};

PASSAGES['psa102.10-12'] = {
  id: 'psa102.10-12',
  refUk: 'Псалом 103:10–12',
  refEn: 'Psalm 103:10–12',
  numbering: 'У частині українських видань цей псалом має номер 102.',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 10, text: 'Не за нашими прогріхами Він поводиться з нами, і відплачує нам не за провинами нашими.' },
      { n: 11, text: 'Бо як високо небо стоїть над землею, велика така Його милість до тих, хто боїться Його,' },
      { n: 12, text: 'як далекий від заходу схід, так Він віддалив від нас наші провини!' },
    ],
    verifiedAgainst: [
      { source: 'wordproject.org — українська Біблія (псалом 103)', date: '2026-10-04' },
      { source: 'bible.com, переклад UBIO (Огієнко) — заголовок «ПСАЛОМ 102 (103)»', date: '2026-10-04' },
    ],
    verifiedNote: 'Нумерація розходиться, як і в усіх восьми псалмах, які ми використовуємо: bible.com друкує 102 (103), wordproject — 103. У посиланні показані обидві. Текст віршів в обох джерелах ідентичний. Вірш 3 цього ж псалма («всі недуги твої вздоровляє») свідомо не береться ніде в застосунку — причина в CLAUDE.md.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 10, text: 'He has not dealt with us according to our sins or repaid us according to our iniquities.' },
      { n: 11, text: 'For as high as the heavens are above the earth, so great is His loving devotion for those who fear Him.' },
      { n: 12, text: 'As far as the east is from the west, so far has He removed our transgressions from us.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com/bsb — Psalm 103', date: '2026-10-04' }],
    verifiedNote: 'Звірено дослівно.',
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Образ навмисно вибрано незамкнений. Північ і південь мають полюси — між ними є скінченна відстань. Схід і захід не мають: іди на захід скільки хочеш, ти ніколи не досягнеш сходу. Псалмоспівець бере єдиний напрямок, у якому відстань не вимірюється.',
    caution: 'Це сказано про те, як Бог поводиться з людиною, а не про те, як легко це дається людині щодо іншої людини. Прощення іншому не стає швидшим від того, що тут написано.',
  },
};


/* ════════════════════════════════════════════════════════════════════
   Маршрут «Втома» (tired-7). Уривки звірив контентний чат 13.11.2026.
   Вихід 18:17–18 додатково звірено 18.11.2026 — там бракувало звичайного
   другого джерела, див. claude/ЗВІРКА_УРИВКІВ_18.11.2026.md у проєкті.
   ════════════════════════════════════════════════════════════════════ */

/* ── День 1 ── */
PASSAGES['mat11.28'] = {
  id: 'mat11.28',
  refUk: 'Від Матвія 11:28',
  refEn: 'Matthew 11:28',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 28, text: 'Прийдіть до Мене, усі струджені та обтяжені, і Я вас заспокою!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-11-13' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-11-13' },
    ],
    verifiedNote: 'Текст ідентичний в обох джерелах. Узято лише вірш 28. Вірші 29–30 («знайдете спокій душам своїм», «тягар Мій легкий») свідомо не взяті: поряд із вправою для людини, що працює на двох роботах, «тягар легкий» звучить як знецінення її втоми, а «знайдете спокій» — як обіцянка результату. Не дописувати їх назад.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 28, text: 'Come to Me, all you who are weary and burdened, and I will give you rest.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com — Berean Standard Bible', date: '2026-11-13' }],
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Це запрошення, а не інструкція. Ісус не каже «перестаньте втомлюватися» і не питає, чому людина дійшла до такого стану. Він звертається саме до втомлених — тих, хто вже несе забагато. У перекладі Огієнка «струджені» — це ті, хто натрудився, а не ті, хто зробив щось не так.',
    caution: 'Вірш не обіцяє, що втома зникне після молитви чи цього уроку. Якщо ти помолився, а сили не повернулися — це не означає, що ти «неправильно прийшов». Для відкритого тону: це слова, які Євангеліє приписує Ісусові; їх можна почути просто як дозвіл визнати, що тобі важко.',
  },
};

/* ── День 2 ── */
PASSAGES['mrk6.31'] = {
  id: 'mrk6.31',
  refUk: 'Від Марка 6:31',
  refEn: 'Mark 6:31',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 31, text: 'І сказав Він до них: Ідіть осібно самі до безлюдного місця, та трохи спочиньте. Бо багато народу приходило та відбувало, аж навіть не мали коли й поживитись.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-11-13' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-11-13' },
    ],
    verifiedNote: 'Текст ідентичний в обох джерелах. Продовження цієї ж сцени (вірші 32–33) винесене в день 5 як окремий уривок mrk6.32-33.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 31, text: 'And He said to them, “Come with Me privately to a solitary place, and let us rest for a while.” For many people were coming and going, and they did not even have time to eat.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com — Berean Standard Bible', date: '2026-11-13' }],
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Учні щойно повернулися з дороги й розповідають, скільки всього зробили. Ісус не хвалить їх за продуктивність і не дає нового завдання — Він каже відпочити. Причина названа прямо: було стільки людей, що не мали часу навіть поїсти. Знайома картина для того, хто їсть у машині між двома роботами.',
    caution: 'Відпочинок тут пропонують конкретним людям у конкретний день — це не правило про те, скільки працювати правильно. І не докір тому, чий графік зараз від нього не залежить.',
  },
};

/* ── День 3 ── */
PASSAGES['psa6.7'] = {
  id: 'psa6.7',
  refUk: 'Псалом 6:7',
  refEn: 'Psalm 6:6',
  numbering: 'В англійських Бібліях це Псалом 6:6 — там надписання псалма не рахують окремим віршем.',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 7, text: 'Змучився я від стогнання свого, щоночі постелю свою обмиваю слізьми, сльозами своїми окроплюю ложе своє!...' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-11-13' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-11-13' },
    ],
    verifiedNote: 'Текст ідентичний в обох джерелах, разом із кінцевим «!...». Виняток із правила про нумерацію: номер САМОГО псалма тут не розходиться — псалми 1–8 мають однаковий номер у септуагінтній і масоретській нумерації. Розходяться номери ВІРШІВ: Огієнко рахує надписання «Для дириґетна хору…» як вірш 1, тому рядок має номер 7; в англійських виданнях, зокрема BSB, це 6:6. Тому в refUk показані обидві нумерації. Взято тільки цей вірш; вірш 3 («уздоров мене, Господи») свідомо не взятий, щоб уривок не читався як обіцянка зцілення.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 6, text: 'I am weary from groaning; all night I flood my bed with weeping and drench my couch with tears.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com — Berean Standard Bible', date: '2026-11-13' }],
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Це не проповідь про втому, а скарга виснаженої людини. Давид не прикрашає свій стан і не робить вигляд, що тримається. У Біблії є місце для такої чесності — і для того, щоб сказати «я змучився» без жодного «але».',
    caution: 'Уривок не ставить діагнозу і не каже, що з тобою відбувається. Якщо ти тижнями не спиш, часто плачеш або тобі важко встати з ліжка — це варто обговорити з лікарем чи психологом. Застосунок їх не замінює.',
  },
};

/* ── День 4 ── */
PASSAGES['jhn4.6'] = {
  id: 'jhn4.6',
  refUk: 'Від Івана 4:6',
  refEn: 'John 4:6',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 6, text: 'Там же була Яковова криниця. І Ісус, дорогою зморений, сів отак край криниці. Було коло години десь шостої.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-11-13' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-11-13' },
      { source: 'wordproject.org — український Огієнко', date: '2026-11-13' },
    ],
    verifiedNote: 'Текст ідентичний у всіх трьох джерелах.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 6, text: 'Since Jacob’s well was there, Jesus, weary from His journey, sat down by the well. It was about the sixth hour.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com — Berean Standard Bible', date: '2026-11-13' }],
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Один короткий рядок: Ісус утомився з дороги і просто сів. Євангеліє не пояснює цю втому і не соромиться її. «Шоста година» — приблизно полудень, найспекотніший час дня. Втома тут — не слабкість віри, а звичайна людська межа.',
    caution: 'З того, що втомився Він, не випливає, що твоя втома має минути так само швидко. Рядок нічого не обіцяє — він тільки не дає зробити з утоми провину.',
  },
};

/* ── День 5 ── */
PASSAGES['mrk6.32-33'] = {
  id: 'mrk6.32-33',
  refUk: 'Від Марка 6:32–33',
  refEn: 'Mark 6:32–33',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 32, text: 'І відпливли вони човном окремо до місця безлюдного.' },
      { n: 33, text: 'І побачили їх, коли плинули, і багато-хто їх розпізнали. І пішки побігли туди з усіх міст, та й їх випередили.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-11-13' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-11-13' },
    ],
    verifiedNote: 'Текст ідентичний в обох джерелах. Вірш 33 узятий свідомо, хоча без нього уривок звучав би «спокійніше»: саме в ньому видно, що запланований відпочинок перервали. Не обрізати до одного вірша 32.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 32, text: 'So they went away in a boat by themselves to a solitary place.' },
      { n: 33, text: 'But many people saw them leaving and recognized them. They ran together on foot from all the towns and arrived before them.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com — Berean Standard Bible', date: '2026-11-13' }],
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Продовження дня 2. Учні справді поїхали відпочивати — і їх випередили. Відпочинок, який сам Ісус запропонував, перервали люди. Тому цей уривок про чесне планування: відпочинок варто планувати навіть тоді, коли знаєш, що його можуть зламати.',
    caution: 'Уривок не каже, що відпочивати марно, бо все одно перервуть. І не каже, що, коли відпочинок зірвався, ти щось зробив не так.',
  },
};

/* ── День 6 ── */
PASSAGES['exo18.17-18'] = {
  id: 'exo18.17-18',
  refUk: 'Вихід 18:17–18',
  refEn: 'Exodus 18:17–18',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 17, text: 'І сказав тесть Мойсеїв до нього: Недобра ця річ, що ти чиниш.' },
      { n: 18, text: 'Справді стомишся і ти, і народ той, що з тобою, бо ця справа тяжча за тебе. Не потрапиш ти чинити її сам один!' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-11-13' },
      { source: 'truechristian.church — Огієнко (текст із Вікіджерел)', date: '2026-11-13' },
      { source: 'ccel.org — Holy Bible: Ukrainian Translation', date: '2026-11-18' },
    ],
    verifiedNote: 'Текст ідентичний у всіх джерелах; у виданні з Вікіджерел стоять знаки наголосу («сто́мишся», «потра́пиш»), у нашому тексті їх прибрано, слова ті самі. Друге джерело контентного чату (truechristian.church) не було з нашого звичайного списку, бо сторінок Виходу 18 на only.bible і wordproject.org він не знайшов. Тому 18.11.2026 звірено додатково з ccel.org — текст збігся слово в слово.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 17, text: 'But Moses’ father-in-law said to him, “What you are doing is not good.' },
      { n: 18, text: 'Surely you and these people with you will wear yourselves out, because the task is too heavy for you. You cannot handle it alone.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com — Berean Standard Bible', date: '2026-11-13' }],
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Мойсей з ранку до вечора сам розбирає справи всього народу. Тесть, Їтро, бачить це і каже прямо: ти так довго не витримаєш, і людям від цього теж гірше. А далі радить поділити роботу з іншими. Це розмова двох людей, де один наважився сказати іншому правду про втому — і де потрібна була допомога.',
    caution: '«Справді стомишся» — це слова тестя до конкретної людини, а не прогноз про тебе і не діагноз. І уривок не дає права різко казати іншим «ти все робиш не так» — Їтро говорить як близька людина, яка допомагає, а не оцінює.',
  },
};

/* ── День 7 ── */
PASSAGES['gen2.2-3'] = {
  id: 'gen2.2-3',
  refUk: 'Буття 2:2–3',
  refEn: 'Genesis 2:2–3',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 2, text: 'І скінчив Бог дня сьомого працю Свою, яку Він чинив. І Він відпочив у дні сьомім від усієї праці Своєї, яку був чинив.' },
      { n: 3, text: 'І поблагословив Бог день сьомий, і його освятив, бо в нім відпочив Він від усієї праці Своєї, яку, чинячи, Бог був створив.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-11-13' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-11-13' },
      { source: 'wordproject.org — український Огієнко', date: '2026-11-13' },
    ],
    verifiedNote: 'Текст ідентичний у всіх трьох джерелах.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 2, text: 'And by the seventh day God had finished the work He had been doing; so on that day He rested from all His work.' },
      { n: 3, text: 'Then God blessed the seventh day and sanctified it, because on that day He rested from all the work of creation that He had accomplished.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com — Berean Standard Bible', date: '2026-11-13' }],
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Відпочинок у Біблії з’являється раніше за будь-яку заповідь про нього — він вписаний у саму розповідь про створення світу. Бог завершує роботу і зупиняється. Збіг із сьомим днем теми — лише підпис до дня, а не доказ і не прихований знак.',
    caution: 'Уривок не вимагає конкретного дня відпочинку і не судить тих, у кого графік зараз не свій. Питання, який день святкувати, у різних церквах вирішують по-різному — урок у цю суперечку не входить.',
  },
};


/* ════════════════════════════════════════════════════════════════════
   Маршрут «Чекати й не знати» (wait-7). Уривки звірив контентний чат
   17.11.2026. Два спірні місця — Йов 2:13 і Псалом 13:3 — дозвірено
   18.11.2026, див. claude/ЗВІРКА_УРИВКІВ_18.11.2026.md у проєкті.

   Тема найнебезпечніша з усіх: частина людей чекає новин про рідних на
   війні. Тому тут немає жодного уривка, де відповідь приходить —
   оливковий листок, звільнення Йосипа, кінець псалма 13 відкинуті
   свідомо. Не дописувати їх назад.
   ════════════════════════════════════════════════════════════════════ */

/* ── День 1 ── */
PASSAGES['psa129.5'] = {
  id: 'psa129.5',
  refUk: 'Псалом 130:5',
  refEn: 'Psalm 130:5',
  numbering: 'У частині українських видань цей псалом має номер 129.',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 5, text: 'Я надіюсь на Господа, має надію душа моя, і на слово Його я вповаю.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-11-17' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-11-17' },
    ],
    verifiedNote: 'Текст ідентичний в обох джерелах. bible.com друкує цей псалом як 129 (септуагінтна нумерація), only.bible — як 130 (масоретська). Номери віршів тут не розходяться: надписання «Пісня прочан» входить у вірш 1 в обох виданнях. Наступний вірш (6) винесено в день 7 окремим уривком psa129.6.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 5, text: 'I wait for the LORD; my soul does wait, and in His word I put my hope.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com — Berean Standard Bible', date: '2026-11-17' }],
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Цей псалом починається словами «З глибини я взиваю до Тебе». Людина, яка це каже, ще не вибралася з глибини. Вона надіється, але відповіді в неї поки немає. Надіятися й не знати тут стоять поруч, і одне не скасовує іншого.',
    caution: 'Вірш не обіцяє, коли і яку відповідь ти отримаєш. Надія тут — це стан людини, а не гарантія результату. Для відкритого тону: це слова давньої молитви, їх можна прочитати просто як чесний опис того, як людина тримається, поки чекає.',
  },
};

/* ── День 2 ── */
PASSAGES['gen8.8-9'] = {
  id: 'gen8.8-9',
  refUk: 'Буття 8:8–9',
  refEn: 'Genesis 8:8–9',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 8, text: 'І послав він від себе голубку, щоб побачити, чи не спала вода з-над землі.' },
      { n: 9, text: 'Та не знайшла та голубка місця спочинку для стопи своєї ноги, і вернулась до нього до ковчегу, бо стояла вода на поверхні всієї землі. І вистромив руку, і взяв він її, та й до себе в ковчег упустив її.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-11-17' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-11-17' },
    ],
    verifiedNote: 'Текст ідентичний в обох джерелах. Наступний вірш (10) винесено в день 5 окремим уривком gen8.10. Вірші 11–12 (оливковий листок; голубка, що більше не повернулася) свідомо не взяті — див. коментар на початку блоку.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 8, text: 'Then Noah sent out a dove to see if the waters had receded from the surface of the ground.' },
      { n: 9, text: 'But the dove found no place to rest her foot, and she returned to him in the ark, because the waters were still covering the surface of all the earth. So he reached out his hand and brought her back inside the ark.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com — Berean Standard Bible', date: '2026-11-17' }],
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Ной не знає, що відбувається за стінами ковчега. Він посилає голубку, щоб дізнатися, а вона повертається ні з чим. Він не сердиться на неї, а простягає руку й бере її назад. Перевірити й нічого не дізнатися — це теж частина очікування, і текст розповідає про це спокійно.',
    caution: 'Уривок обривається там, де відповіді ще немає, і це навмисно. Він не каже, що перевіряти марно, і не обіцяє, що наступного разу новина прийде.',
  },
};

/* ── День 3 ── */
PASSAGES['psa12.2-3'] = {
  id: 'psa12.2-3',
  refUk: 'Псалом 13:2–3',
  refEn: 'Psalm 13:1–2',
  numbering: 'В англійських Бібліях це Псалом 13:1–2 — там надписання псалма не рахують окремим віршем. У частині українських видань цей псалом має номер 12.',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 2, text: 'Доки, Господи, будеш мене забувати назавжди, доки будеш ховати від мене обличчя Своє?' },
      { n: 3, text: 'Як довго я буду складати в душі своїй болі, у серці своїм щодня смуток? Як довго мій ворог підноситись буде над мене?' },
    ],
    verifiedAgainst: [
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-11-17' },
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-11-17' },
      { source: 'ukrbs.org — Українське Біблійне Товариство, UBIO', date: '2026-11-17' },
      { source: 'ccel.org — Holy Bible: Ukrainian Translation', date: '2026-11-18' },
    ],
    verifiedNote: 'Вірш 2 ідентичний у всіх джерелах. У вірші 3 джерела розійшлися втричі: only.bible «у серці своїм щодня смуток»; bible.com «у сеці своїм щодня смуток» — одруківка, бо такого слова немає; ukrbs.org «у серці своїм — щодня смуток», з тире. 18.11.2026 звірено з четвертим джерелом (ccel.org): «у серці своїм щодня смуток», без тире. Узято цей варіант. Нумерація розходиться тричі: bible.com «ПСАЛОМ 12 (13)», вірші 2–3; only.bible псалом 13, вірші 2–3 з надписанням як вірш 1; англійські видання не рахують надписання віршем, тому там 13:1–2. Вірші 4–7 свідомо не взяті: у в. 4 «щоб на смерть не заснув я», а кінець псалма («Він добродійство для мене вчинив») читається як уже отримана відповідь.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 1, text: 'How long, O LORD? Will You forget me forever? How long will You hide Your face from me?' },
      { n: 2, text: 'How long must I wrestle in my soul, with sorrow in my heart each day? How long will my enemy dominate me?' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com — Berean Standard Bible', date: '2026-11-17' }],
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Чотири рази поспіль одне питання: «Доки? Як довго?» Давид не робить вигляд, що він спокійний, і не відповідає сам собі готовою фразою. Він питає Бога прямо. У Біблії є місце для цього питання, і воно не вважається браком віри.',
    caution: 'Уривок не каже, що Бог тебе забув. Це слова людини, яка так почувається, і вона має право це сказати. Уривок також не каже, що незабаром усе вирішиться.',
  },
};

/* ── День 4 ── */
PASSAGES['gen40.23'] = {
  id: 'gen40.23',
  refUk: 'Буття 40:23',
  refEn: 'Genesis 40:23',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 23, text: 'Та начальник чашників не пам’ятав про Йосипа, та й забув за нього.' },
    ],
    verifiedAgainst: [
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-11-17' },
      { source: 'wordproject.org — український Огієнко', date: '2026-11-17' },
    ],
    verifiedNote: 'Текст ідентичний в обох джерелах. Узято один вірш. Продовження (Буття 41: через два роки Йосипа згадали й піднесли) свідомо не взяте: поряд із вправою воно читалося б як обіцянка «тебе теж згадають і піднесуть».',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 23, text: 'The chief cupbearer, however, did not remember Joseph; he forgot all about him.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com — Berean Standard Bible', date: '2026-11-17' }],
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Йосип у в’язниці не з власної вини. Він допоміг чашникові й попросив тільки одного: згадати про нього, коли той вийде на волю. Чашник вийшов і забув. Біблія розповідає про це одним сухим рядком, без пояснень. Так буває і з листами, дзвінками й обіцяними відповідями.',
    caution: 'Уривок не обіцяє, що тебе неодмінно згадають, як потім згадали Йосипа. Він лише чесно показує, що люди забувають і що це болить.',
  },
};

/* ── День 5 ── */
PASSAGES['gen8.10'] = {
  id: 'gen8.10',
  refUk: 'Буття 8:10',
  refEn: 'Genesis 8:10',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 10, text: 'І він зачекав іще других сім день, і знову з ковчегу голубку послав.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-11-17' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-11-17' },
    ],
    verifiedNote: 'Текст ідентичний в обох джерелах. Продовження дня 2. Вірш 11 (голубка повертається з оливковим листком) свідомо не взятий: уривок закінчується на дії, а не на результаті, щоб не обіцяти, що «друга спроба спрацює».',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 10, text: 'Noah waited seven more days and again sent out the dove from the ark.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com — Berean Standard Bible', date: '2026-11-17' }],
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Після першої невдалої спроби Ной не опускає рук, але й не поспішає. Він чекає ще тиждень і пробує знову. Один простий рядок, у якому є і терпіння, і дія.',
    caution: 'Вірш не обіцяє, що друга спроба буде вдалою. Він про те, що спробувати знову — нормально, а не про гарантований результат.',
  },
};

/* ── День 6 ── */
PASSAGES['job2.13'] = {
  id: 'job2.13',
  refUk: 'Йов 2:13',
  refEn: 'Job 2:13',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 13, text: 'І сиділи вони з ним на землі сім день та сім ночей, і ніхто не промовив до нього ні слова, бо вони бачили, що біль його вельми великий...' },
    ],
    verifiedAgainst: [
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-11-17' },
      { source: 'bible.branham.com.ua — переклад UBIO (Огієнко)', date: '2026-11-18' },
      { source: 'ccel.org — Holy Bible: Ukrainian Translation', date: '2026-11-18' },
    ],
    verifiedNote: 'Контентний чат знайшов цей вірш лише на only.bible і позначив як такий, що потребує звірки; до другого джерела урок дня 6 не можна було публікувати. 18.11.2026 звірено ще з двома джерелами — текст збігся слово в слово в обох. Одна відмінність: кінцева трикрапка після «вельми великий» є на only.bible і ccel.org, а на branham її немає; трикрапку залишено. На ccel.org перекладач не названий («Holy Bible: Ukranian Translation»), тому джерелом, яке прямо називає Огієнка, лишаються only.bible і branham.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 13, text: 'Then they sat on the ground with him for seven days and seven nights, but no one spoke a word to him because they saw how intense his suffering was.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com — Berean Standard Bible', date: '2026-11-17' }],
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Друзі Йова прийшли, побачили, як йому боляче, і сім днів просто сиділи поруч на землі. Ніхто не пояснював, чому так сталося, і ніхто не обіцяв, що все минеться. Найкраще в цій історії вони зробили саме тоді, коли мовчали.',
    caution: 'Далі в книзі ці самі друзі почали говорити і звинувачувати Йова в його біді. Тому уривок не про те, що треба знайти правильні слова. Він про присутність. І він не дає права казати людині, яка чекає, «все буде добре».',
  },
};

/* ── День 7 ── */
PASSAGES['psa129.6'] = {
  id: 'psa129.6',
  refUk: 'Псалом 130:6',
  refEn: 'Psalm 130:6',
  numbering: 'У частині українських видань цей псалом має номер 129.',
  uk: {
    status: 'verified',
    translation: 'OHIENKO',
    verses: [
      { n: 6, text: 'Виглядає душа моя Господа більш, ніж поранку сторожа, що до ранку вона стереже.' },
    ],
    verifiedAgainst: [
      { source: 'bible.com, переклад UBIO (Огієнко 1962)', date: '2026-11-17' },
      { source: 'only.bible — Біблія в пер. Івана Огієнка', date: '2026-11-17' },
    ],
    verifiedNote: 'Текст ідентичний в обох джерелах. Номер псалма розходиться (129 на bible.com, 130 на only.bible), номер вірша — ні. Продовжує вірш дня 1 (psa129.5). Вірші 7–8 (про визволення Ізраїля від прогріхів) не взяті: вони про інше і змістили б фокус дня.',
  },
  en: {
    status: 'verified',
    translation: 'BSB',
    verses: [
      { n: 6, text: 'My soul waits for the Lord more than watchmen wait for the morning—more than watchmen wait for the morning.' },
    ],
    verifiedAgainst: [{ source: 'biblehub.com — Berean Standard Bible', date: '2026-11-17' }],
  },
  context: {
    author: 'Редакторський коментар (людина)',
    body: 'Нічна сторожа не може пришвидшити світанок. Вона просто тримає варту до ранку, година за годиною. Псалмоспівець порівнює своє очікування саме з цим: не з кінцем ночі, а з тим, як людина цю ніч вистоює.',
    caution: 'Вірш не каже, коли настане «твій ранок», і не обіцяє, що це станеться цього тижня. У ньому немає дати — тільки чесне очікування.',
  },
};
