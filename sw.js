// Lecture hors connexion : internet d'abord, copie enregistrée si pas de connexion
const CACHE = 'ecc-v1';
const PAGES = [
  './', 'index.html', 'manifest.json', 'logo-ecc.png', 'livres.txt',
  'livre-technologie-athee.html', 'livre-triomphe-du-bien-sur-le-mal.html',
  'livre-monde-a-besoin-d-un-roi-juste.html', 'livre-eglise-de-ce-siecle-present.html',
  'dernier-age.html'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.allSettled(PAGES.map(p => c.add(p))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.status === 200) {
        const copie = res.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(req, copie)));
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })
      .then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
