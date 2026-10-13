/**
 * SENİN MARKAN — STATİK VANILLA SERVICE WORKER
 *
 * Stratejiler:
 * - Gezinme İstekleri (HTML/Sayfalar): Network-First (çevrimdışı durumunda /cevrimdisi yedeği)
 * - Statik Varlıklar (CSS, JS, Yazı Tipleri, İkonlar): Cache-First / Stale-While-Revalidate
 * - Sıfır Çerez / Sıfır PII / Sıfır Analitik Önbellekleme
 * - Boyut Bütçesi: <= 3KB Gzip
 */

const CACHE_NAME = 'seninmarkan-v2';

const PRECACHE_ASSETS = [
  '/',
  '/cevrimdisi',
  '/favicon.svg',
  '/favicon.ico',
  '/icon-192.png',
  '/icon-512.png',
  '/fonts/manrope-latin.woff2',
  '/site.webmanifest'
];

// Kurulum: Çekirdek varlıkları önbelleğe al
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Etkinleştirme: Eski önbellek sürümlerini temizle ve istemcileri devral
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// Ağ İsteği Yakalama (Fetch)
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Harici API ve analitik çağrılarını önbelleğe alma
  if (
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/_vercel') ||
    url.hostname.includes('web3forms.com')
  ) {
    return;
  }

  // 1. Gezinme (Sayfa/HTML) İstekleri: Network-First + Çevrimdışı Yedeği
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(networkRes => {
          if (networkRes && networkRes.status === 200) {
            const clone = networkRes.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
          }
          return networkRes;
        })
        .catch(() => {
          return caches.match(req).then(cachedPage => {
            return cachedPage || caches.match('/cevrimdisi');
          });
        })
    );
    return;
  }

  // 2. Statik Varlıklar (CSS, JS, Fonts, Images): Cache-First + Ağ Yedeği
  const isStatic =
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/_astro/') ||
    url.pathname.startsWith('/fonts/') ||
    url.pathname.startsWith('/demos/') ||
    /\.(woff2|svg|png|jpg|webp|css|js|ico)$/i.test(url.pathname);

  if (isStatic) {
    event.respondWith(
      caches.match(req).then(cachedRes => {
        if (cachedRes) {
          // Arka planda güncelle (stale-while-revalidate)
          fetch(req).then(freshRes => {
            if (freshRes && freshRes.status === 200) {
              caches.open(CACHE_NAME).then(cache => cache.put(req, freshRes));
            }
          }).catch(() => {});
          return cachedRes;
        }

        return fetch(req).then(networkRes => {
          if (networkRes && networkRes.status === 200) {
            const clone = networkRes.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
          }
          return networkRes;
        });
      })
    );
  }
});
