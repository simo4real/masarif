const CACHE = 'masarif-fc26386d94';
const ASSETS = [
    "./",
    "./index.html",
    "./app.js",
    "./style.css",
    "./manifest.json",
    "./icon.svg"
];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
    event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;
    let url;
    try { url = new URL(request.url); } catch (e) { return; }
    if (url.origin !== self.location.origin) return;
    if (request.mode === 'navigate') {
        event.respondWith(caches.match('./index.html').then((hit) => hit || fetch(request)));
        return;
    }
    event.respondWith(caches.match(request).then((hit) => {
        if (hit) return hit;
        return fetch(request).then((response) => {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
            return response;
        });
    }));
});
