// 앱으로 설치한 뒤 인터넷이 끊겨도 화면이 열리게 함. 늘 새 파일을 먼저 받고, 회원 자료(/api)는 저장하지 않음
const NAME = 'tennis-1', FILES = ['./', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(NAME).then(k => k.put(e.request, c))); } return r; }).catch(async () => await caches.match(e.request, { ignoreSearch: true }) || Response.error()));
});
