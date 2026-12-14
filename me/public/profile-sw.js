// Only cache the public homepage. The deployment-specific assets have their own
// cache headers. API calls, media ranges and other navigations pass through.
const cacheName = 'profile-document-v1'
const home = self.location.origin + '/'

async function refresh() {
  const response = await fetch('https://lovlydev-me.pages.dev/', {
    cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(6000),
  })
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) {
    throw new Error('Profile unavailable')
  }
  const html = await response.text()
  if (!html.includes('<h1>lovlygod') || !html.includes('</html>')) throw new Error('Incomplete profile')
  // Rebuild headers after decompression. Keep the navigation on the custom origin.
  const page = new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
  const cache = await caches.open(cacheName)
  await cache.put(home, page.clone())
  return page
}

self.addEventListener('install', event => {
  event.waitUntil(refresh().then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.mode !== 'navigate' || request.method !== 'GET' || request.url !== home) return
  const fresh = refresh()
  event.waitUntil(fresh.catch(() => {}))
  event.respondWith((async () => {
    const saved = await caches.match(home, { cacheName })
    if (saved && request.cache !== 'reload' && request.cache !== 'no-cache') return saved
    return fresh.catch(() => saved || fetch(request))
  })())
})
