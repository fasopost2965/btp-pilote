// Service Worker — BTP Pilote Offline-First
// Stratégie: cache-first pour assets, network-first pour API
// Background Sync pour la queue offline

const CACHE_NAME    = 'btp-pilote-v1';
const API_BASE      = '/api/';
const OFFLINE_PAGE  = '/offline.html';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  OFFLINE_PAGE,
];

// =====================
// Install — cache assets statiques
// =====================
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// =====================
// Activate — nettoyage anciens caches
// =====================
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// =====================
// Fetch — stratégie hybride
// =====================
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // API calls — network first, pas de cache API (données dynamiques)
  if (url.pathname.startsWith(API_BASE)) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Assets statiques — cache first
  event.respondWith(cacheFirst(request));
});

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    return response;
  } catch {
    // Hors ligne : retourne null (le hook useOfflineSync gère la queue)
    return new Response(
      JSON.stringify({ error: 'offline', message: 'Hors ligne — action mise en queue.' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    return caches.match(OFFLINE_PAGE) ?? new Response('Hors ligne', { status: 503 });
  }
}

// =====================
// Background Sync — sync queue offline
// =====================
self.addEventListener('sync', event => {
  if (event.tag === 'sync-btp-queue') {
    event.waitUntil(syncOfflineQueue());
  }
});

async function syncOfflineQueue() {
  // Notifie le client de lancer la sync
  const clients = await self.clients.matchAll({ type: 'window' });
  clients.forEach(client => {
    client.postMessage({ type: 'SYNC_QUEUE' });
  });
}

// =====================
// Push Notifications
// =====================
self.addEventListener('push', event => {
  if (!event.data) return;

  const { title, body, icon } = event.data.json();
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon:  icon ?? '/icons/icon-192.png',
      badge: '/icons/icon-72.png',
      vibrate: [200, 100, 200],
      data: { url: '/' },
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    self.clients.openWindow(event.notification.data?.url ?? '/')
  );
});
