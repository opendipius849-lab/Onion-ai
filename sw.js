const CACHE = "diva-os-3";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./diva.js",
  "./game.js",
  "./race.html",
  "./race.js",
  "./race.css",
  "./manifest.json",
  "./diva-avatar.png",
  "./assets/hero.png",
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  e.respondWith(caches.match(e.request).then((h) => h || fetch(e.request)));
});
