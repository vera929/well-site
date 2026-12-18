const CACHE_PREFIX = 'well-precache-'
const CACHE_NAME = CACHE_PREFIX + 'dd7613e0b5c5'
const SCOPE_URL = self.registration.scope
const INDEX_URL = new URL('index.html', SCOPE_URL).href
const PRECACHE_URLS = [
  "",
  ".nojekyll",
  "assets/index-DpAsqYIj.css",
  "assets/index-L89zb7fU.js",
  "assets/web-Bqu9UwPj.js",
  "assets/web-xcdlhO76.js",
  "assets/web-xy5BoSJK.js",
  "favicon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "index.html",
  "manifest.webmanifest"
].map(
  (item) => new URL(item, SCOPE_URL).href,
)

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (response.ok) {
            const cache = await caches.open(CACHE_NAME)
            await cache.put(INDEX_URL, response.clone())
          }
          return response
        })
        .catch(async () => {
          return (
            (await caches.match(INDEX_URL)) ||
            (await caches.match(SCOPE_URL)) ||
            Response.error()
          )
        }),
    )
    return
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached
      return fetch(request).then(async (response) => {
        if (response.ok && response.type === 'basic') {
          const cache = await caches.open(CACHE_NAME)
          await cache.put(request, response.clone())
        }
        return response
      })
    }),
  )
})
