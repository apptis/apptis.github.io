/* Budget éclair : fonctionne hors-ligne. Change VERSION à chaque mise à jour de l'app. */
const VERSION = 'lb-488';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './fonts/atkinson.css', './fonts/AtkinsonHyperlegible-Regular.woff', './fonts/AtkinsonHyperlegible-Bold.woff', './fonts/Nunito-latin.woff2', './img/enveloppe-1.webp?v=2', './img/enveloppe-3.webp?v=2', './img/enveloppe-4.webp?v=2', './img/enveloppe-5.webp?v=2', './img/enveloppe-8.webp?v=2', './img/enveloppe-9.webp?v=2', './img/enveloppe-11.webp?v=2', './img/enveloppe-12.webp?v=2', './img/enveloppe-22.webp?v=2', './img/enveloppe-24.webp?v=2', './img/lui-1.webp', './img/lui-2.webp', './img/lui-3.webp', './img/lui-4.webp', './img/lui-5.webp', './img/lui-6.webp', './img/lui-7.webp', './img/lui-8.webp', './img/lui-9.webp', './img/lui-10.webp', './img/lui-11.webp', './img/lui-12.webp', './img/lui-13.webp', './img/lui-14.webp', './img/lui-15.webp', './img/lui-16.webp', './img/lui-17.webp', './img/lui-18.webp', './img/lui-19.webp', './img/lui-20.webp', './img/lui-21.webp', './img/lui-22.webp', './img/lui-23.webp', './img/lui-24.webp', './img/elle-1.webp', './img/elle-2.webp', './img/elle-3.webp', './img/elle-4.webp', './img/elle-5.webp', './img/elle-6.webp', './img/elle-8.webp', './img/elle-9.webp', './img/elle-10.webp', './img/elle-11.webp', './img/elle-12.webp', './img/elle-13.webp', './img/elle-15.webp', './img/elle-16.webp', './img/elle-17.webp', './img/elle-18.webp', './img/elle-19.webp', './img/elle-20.webp', './img/elle-21.webp', './img/elle-22.webp', './img/elle-24.webp', './img/elle-25.webp', './img/logo-clair.webp', './img/logo-sombre.webp', './img/logo-marine.webp', './img/eclair-etoiles-clair.webp', './img/eclair-etoiles-sombre.webp', './img/logo-phrase-clair.webp', './img/logo-phrase-sombre.webp'];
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
