const CACHE_NAME = 'gastos-facil-cache-v1'
const urlsToCache = [
  './',
  './index.html',
  './assets/'
]

// Instalar y cachear los archivos
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  )
})

// Servir desde cache cuando esté disponible
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => response || fetch(event.request))
  )
})
