// Офлайн-оболонка. Свіжий код важливіший за офлайн, тому стратегія —
// «спершу мережа, кеш як запасний варіант».
//
// A10 з аудиту 12.11.2026. Попередня версія кешувала БУДЬ-ЯКИЙ GET зі
// свого домену. Наслідки, від гіршого до меншого:
//
//  1. `/stats?key=…` осідав у кеші браузера власника — разом із ключем
//     доступу до статистики. Те саме стосувалося б `/invite?key=…`,
//     тобто механізму видачі перепусток.
//  2. Кешувалися помилкові відповіді. Один збій на мережі — і людина
//     далі отримувала з кешу ту саму помилку, навіть коли сервер уже
//     працював.
//  3. На будь-який невдалий запит віддавався `index.html`. Для
//     навігації це правильно. Для JS-модуля — ні: браузер отримує
//     HTML замість коду й падає з повідомленням, у якому неможливо
//     впізнати причину («Unexpected token '<'»).

const CACHE = 'sia-v1';
const SHELL = [
  './', './index.html', './config.js',
  './src/styles.css',
  './public/manifest.webmanifest',
  './public/icons/icon.svg',
];

/** Адреси, яких service worker не торкається взагалі. */
const NEVER_CACHE_PATHS = [
  '/api/',        // платні запити, події, синхронізація прогресу
  '/stats',       // сторінка власника
  '/invite',      // видача перепусток
  '/revoke',
  '/unrevoke',
];

/** Параметри, поява яких в адресі робить її секретною. */
const SECRET_PARAMS = ['key', 'pass'];

function offLimits(url) {
  if (NEVER_CACHE_PATHS.some(p => url.pathname === p || url.pathname.startsWith(p))) return true;
  return SECRET_PARAMS.some(p => url.searchParams.has(p));
}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Секретне й динамічне проходить повз service worker напряму.
  if (offLimits(url)) return;

  e.respondWith(
    fetch(req)
      .then(res => {
        // Кешується ТІЛЬКИ вдала відповідь зі свого домену. Інакше одна
        // помилка 500 застрягає в кеші й переживає полагоджений сервер.
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(hit => {
        if (hit) return hit;
        // Оболонка віддається лише там, де чекають на сторінку. Для
        // модуля, стилю чи картинки чесніше відповісти помилкою:
        // HTML замість JS ламається так, що причину не впізнати.
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504, statusText: 'offline' });
      }))
  );
});
