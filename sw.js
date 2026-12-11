// Service worker: precache the app shell so everything works offline.
const VERSION = "v1.4.1";
const CACHE = `eiu-${VERSION}`;
const ASSETS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/style.css",
  "js/app.js",
  "js/i18n.js",
  "js/util.js",
  "js/store.js",
  "js/content.js",
  "js/quiz.js",
  "js/speech.js",
  "js/reader.js",
  "js/icons.js",
  "js/themes.js",
  "js/releases.js",
  "js/config.js",
  "js/account.js",
  "whatsnew.js",
  "qr.svg",
  "js/data/grammar.js",
  "js/data/grammar-a.js",
  "js/data/grammar-b.js",
  "js/data/vocab.js",
  "js/data/placement.js",
  "vendor/pdfjs/pdf.min.mjs",
  "vendor/pdfjs/pdf.worker.min.mjs",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
  "icons/apple-touch-icon.png",
  "docs/sample-pack.json"
];

// cache: "reload" skips the browser's HTTP cache. GitHub Pages lets browsers keep files for
// 10 minutes, so without it an update installed soon after the last one could store old copies.
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: "reload" })))));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("eiu-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", e => { if (e.data === "skipWaiting") self.skipWaiting(); });

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match("index.html")));
    return;
  }
  // Cache first, then network (and cache the result).
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
