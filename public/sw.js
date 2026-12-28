/* MCDP offline/repeat-visit cache. Scoped to the GitHub Pages project path. */
const CACHE_PREFIX = 'mcdp-site-';
const CACHE_VERSION = 'v5';;;
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;
const BASE_PATH = new URL(self.registration.scope).pathname;
const CORE_ASSETS = [BASE_PATH, BASE_PATH + 'index.html', BASE_PATH + 'style.css', BASE_PATH + 'responsive.css', BASE_PATH + 'design-system.css', BASE_PATH + 'script.js'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(CORE_ASSETS.map(async path => {
      const response = await fetch(path, { cache: 'reload' });
      if (response.ok) await cache.put(path, response);
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
function inScope(url) { return url.origin === self.location.origin && url.pathname.startsWith(BASE_PATH); }
function valid(response) { return response && response.ok && response.type === 'basic'; }
async function save(request, response) {
  if (!valid(response)) return;
  const cache = await caches.open(CACHE_NAME);
  await cache.put(request, response.clone());
}
async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2800);
    try {
      const response = await fetch(request, { signal: controller.signal });
      if (valid(response)) await save(request, response);
      return response;
    } finally { clearTimeout(timeout); }
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    const home = await cache.match(BASE_PATH) || await cache.match(BASE_PATH + 'index.html');
    if (home && request.mode === 'navigate') return home;
    return new Response('You are offline. Reconnect and try again.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
}
async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  const refresh = fetch(request).then(async response => { if (valid(response)) await save(request, response); return response; }).catch(() => null);
  return cached || await refresh || new Response('', { status: 504 });
}
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (!inScope(url)) return;
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(networkFirst(request));
    return;
  }
  if (['style', 'script', 'image', 'font'].includes(request.destination)) event.respondWith(staleWhileRevalidate(request));
});
