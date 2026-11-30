// Minimal service worker so the app is installable on PC/Android. Always uses the network.
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => self.clients.claim());
self.addEventListener('fetch', () => {});
