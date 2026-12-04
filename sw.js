// Офлайн-кэш оболочки приложения.
importScripts("release.js");
const VERSION = `hrum-${HRUM_RELEASE.version}`;
const SHELL = [
  "./", "index.html", "styles.css", "release.js", "app.js", "products.js", "perekrestok.js", "globus.js", "vkusvill.js", "dodo.js", "alcohol.js", "prices.js", "basket.js", "manifest.webmanifest",
  "vendor/html5-qrcode.min.js", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/author.png",
  "fonts.css", "fonts/comfortaa-cyrillic-0.woff2", "fonts/comfortaa-latin-1.woff2", "fonts/nunito-cyrillic-2.woff2", "fonts/nunito-latin-3.woff2", "fonts/onest-cyrillic-4.woff2", "fonts/onest-latin-5.woff2", "fonts/unbounded-cyrillic-6.woff2", "fonts/unbounded-latin-7.woff2",
];

self.addEventListener("install", e => {
  // cache: "reload" — мимо HTTP-кэша браузера (GitHub Pages разрешает держать файлы 10 минут),
  // иначе в новую версию попадали старые файлы
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  // Open Food Facts — всегда из сети
  if (url.hostname.endsWith("openfoodfacts.org")) return;
  if (url.origin !== location.origin) return;
  // Своё: сначала сеть (чтобы обновления приходили сразу), без сети — кэш.
  // no-cache: всегда сверяемся с сайтом (если файл тот же — короткий ответ 304), а не берём
  // копию браузера, которая на iPhone держалась до 10 минут после выкладки
  const fresh = e.request.mode === "navigate" ? fetch(e.request.url, { cache: "no-cache" }) : fetch(e.request, { cache: "no-cache" });
  e.respondWith(
    fresh
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
