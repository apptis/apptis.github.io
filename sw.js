/* Budget éclair : fonctionne hors-ligne. Change VERSION à chaque mise à jour de l'app. */
const VERSION = 'lb-443';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './fonts/atkinson.css', './fonts/AtkinsonHyperlegible-Regular.woff', './fonts/AtkinsonHyperlegible-Bold.woff', './fonts/Nunito-latin.woff2', './img/enveloppe-1.webp', './img/enveloppe-3.webp', './img/enveloppe-4.webp', './img/enveloppe-5.webp', './img/enveloppe-8.webp', './img/enveloppe-9.webp', './img/enveloppe-11.webp', './img/enveloppe-12.webp', './img/enveloppe-22.webp', './img/enveloppe-24.webp', './img/logo-clair.webp', './img/logo-sombre.webp', './img/logo-eclair-clair.webp', './img/logo-eclair-sombre.webp', './img/eclair-etoiles-clair.webp', './img/eclair-etoiles-sombre.webp', './img/eclair-clair.webp', './img/eclair-sombre.webp', './img/logo-phrase-clair.webp', './img/logo-phrase-sombre.webp'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const u = new URL(r.url);
  if (r.mode === 'navigate' || /\.(html|webmanifest)$/.test(u.pathname) || u.pathname.endsWith('/')) {
    // Pages : on cherche d'abord la dernière version en ligne, sinon la copie enregistrée (hors-ligne).
    e.respondWith(fetch(r).then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r, {ignoreSearch: true}).then(h => h || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r, {ignoreSearch: true}).then(hit => {
    const net = fetch(r).then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
