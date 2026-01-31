/* sw.js - Service Worker for PWA */

const CACHE_NAME = 'rotc-inv-v2';
const ASSETS = [
    './',
    './index.html',
    './css/style.css',
    './js/app.js',
    './js/db.js',
    './js/store.js',
    './js/utils.js',
    './js/components/Login.js',
    './js/components/Dashboard.js',
    './js/components/InventoryView.js',
    './js/components/LogsView.js',
    './js/components/Modals.js',
    'https://unpkg.com/dexie@3.2.4/dist/dexie.js',
    'https://unpkg.com/lucide@latest',
    'https://cdn.jsdelivr.net/npm/chart.js',
    'https://unpkg.com/html5-qrcode',
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap'
];

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
    );
});

self.addEventListener('fetch', (e) => {
    e.respondWith(
        caches.match(e.request).then(response => {
            return response || fetch(e.request);
        })
    );
});
