// Service worker: a small script the browser runs in the background, between
// the page and the network. Here it keeps a copy of every app file so the
// countdown still opens when the tablet's Wi-Fi is down.

// Change this name whenever you want every tablet to drop its old copy.
const CACHE = "mcat-v1";

// Everything the app needs to open offline.
const APP_FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./dates.js",
  "./quotes.js",
  "./quotes.json",
  "./flag.svg",
  "./stethoscope.svg",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
];

// 1. Install: download and store every app file.
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(APP_FILES)));
  self.skipWaiting(); // use the new version right away
});

// 2. Activate: delete caches from older versions.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name)))
    )
  );
  self.clients.claim(); // control the page that is already open
});

// 3. Fetch: network first, so updates show up; the saved copy if offline.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone(); // a response body can only be read once
          // waitUntil: keep the worker alive until the copy is saved.
          event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy)));
        }
        return response;
      })
      // Offline: the saved copy, or the main page if this exact file was never saved.
      .catch(() =>
        caches.match(request, { ignoreSearch: true }).then((saved) => saved || caches.match("./"))
      )
  );
});
