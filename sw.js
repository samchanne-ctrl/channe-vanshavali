/*
 * Service Worker for चन्ने वंशावळ (Channe Family Tree App)
 * - Uses relative paths (./) so it works inside GitHub Pages repository subfolders.
 * - Never caches Firebase / Firestore / Auth requests to protect real-time sync and security.
 * - Uses Network-First for HTML (so GitHub updates appear immediately) with offline fallback.
 * - Uses Stale-While-Revalidate for static UI assets (Tailwind, Leaflet, fonts, icons).
 */

const CACHE_NAME = 'channe-vanshavali-v1';

// Core app files in the same repository folder (relative paths)
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Hosts that must NEVER be cached (live database, auth, dynamic map tiles, geocoding)
const BYPASS_HOST_PATTERNS = [
  'firestore.googleapis.com',
  'firebaseio.com',
  'firebase.googleapis.com',
  'firebaseinstallations.googleapis.com',
  'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com',
  'basemaps.cartocdn.com',
  'server.arcgisonline.com',
  'tile.openstreetmap.org',
  'nominatim.openstreetmap.org',
  'photon.komoot.io'
];

// Bilingual offline fallback page (shown only if offline and index.html is not cached yet)
const OFFLINE_HTML = `<!DOCTYPE html>
<html lang="mr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ऑफलाइन | चन्ने वंशावळ</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Noto Sans Devanagari', system-ui, sans-serif;
      background-color: #FDF8F0;
      color: #2D1A12;
      padding: 20px;
      text-align: center;
    }
    .card {
      background: #ffffff;
      border: 2px solid #C59B27;
      border-radius: 20px;
      padding: 28px 24px;
      max-width: 380px;
      box-shadow: 0 10px 25px rgba(122, 28, 28, 0.12);
    }
    h1 { color: #7A1C1C; font-size: 22px; margin: 10px 0; }
    p { font-size: 14px; line-height: 1.6; color: #4A3528; margin: 8px 0; }
    button {
      margin-top: 16px;
      background: #7A1C1C;
      color: #FEF3C7;
      border: none;
      padding: 10px 22px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="card">
    <div style="font-size:44px;">🌳</div>
    <h1>चन्ने वंशावळ</h1>
    <p><strong>इंटरनेट कनेक्शन उपलब्ध नाही.</strong><br/>कृपया मोबाईल डेटा किंवा Wi-Fi सुरू करा आणि पुन्हा प्रयत्न करा.</p>
    <p style="font-size:12px;color:#785A46;">You are currently offline. Please reconnect to view and update the live Channe Family Tree.</p>
    <button onclick="location.reload()">पुन्हा प्रयत्न करा / Retry</button>
  </div>
</body>
</html>`;

// Helper: check if a URL should bypass the Service Worker cache completely
function shouldBypassCache(url) {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return true;
  }
  const hostname = url.hostname.toLowerCase();
  return BYPASS_HOST_PATTERNS.some((pattern) => hostname.includes(pattern));
}

// Install: pre-cache core shell assets individually so one missing icon won't break install
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const asset of CORE_ASSETS) {
        try {
          const response = await fetch(asset, { cache: 'reload' });
          if (response && response.ok) {
            await cache.put(asset, response);
          }
        } catch (err) {
          // Ignore individual failures (e.g., if an optional icon hasn't been uploaded yet)
        }
      }
    }).then(() => self.skipWaiting())
  );
});

// Activate: remove outdated cache versions and take control immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch: apply strategy based on request type
self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Only handle GET requests
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (err) {
    return;
  }

  // Always bypass Firebase, Auth, map tiles, geocoding, and non-HTTP schemes
  if (shouldBypassCache(url)) return;

  // 1) Page navigations / HTML (Network-First so app updates on GitHub appear quickly)
  const isNavigation =
    request.mode === 'navigate' ||
    (request.headers.get('accept') && request.headers.get('accept').includes('text/html'));

  if (isNavigation) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok && url.origin === self.location.origin) {
            const copyForRequest = networkResponse.clone();
            const isHome = url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
            const copyForIndex = isHome ? networkResponse.clone() : null;
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, copyForRequest);
              if (copyForIndex) {
                cache.put('./index.html', copyForIndex);
              }
            });
          }
          return networkResponse;
        })
        .catch(async () => {
          const cached =
            (await caches.match(request)) ||
            (await caches.match('./index.html')) ||
            (await caches.match('./'));
          if (cached) return cached;
          return new Response(OFFLINE_HTML, {
            status: 503,
            headers: { 'Content-Type': 'text/html; charset=utf-8' }
          });
        })
    );
    return;
  }

  // 2) Same-origin static assets (manifest, icons, local CSS/JS) — Stale-While-Revalidate
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetchPromise = fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.ok) {
              const copy = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return networkResponse;
          })
          .catch(() => cached);
        return cached || fetchPromise;
      })
    );
    return;
  }

  // 3) External UI CDNs (Tailwind, Leaflet CSS/JS, Google Fonts) — Stale-While-Revalidate
  const isAllowedCdn =
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('fonts.gstatic.com') ||
    url.hostname.includes('unpkg.com') ||
    url.hostname.includes('cdn.tailwindcss.com');

  if (isAllowedCdn) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetchPromise = fetch(request)
          .then((networkResponse) => {
            if (networkResponse && (networkResponse.ok || networkResponse.type === 'opaque')) {
              const copy = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return networkResponse;
          })
          .catch(() => cached);
        return cached || fetchPromise;
      })
    );
  }
});

// Allow the app page to trigger an immediate SW update if desired
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
