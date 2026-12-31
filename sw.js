// 앱으로 설치한 뒤 인터넷이 끊겨도 화면이 열리게 함. 늘 새 파일을 먼저 받고, 회원 자료(/api)는 저장하지 않음
const NAME = 'tennis-1', FILES = ['./', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/') || u.pathname.startsWith('/pic/')) return;
  e.respondWith(fetch(e.request, e.request.mode === 'navigate' ? { cache: 'no-cache' } : {}).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(NAME).then(k => k.put(e.request, c))); } return r; }).catch(async () => await caches.match(e.request, { ignoreSearch: true }) || Response.error()));
});
// 알림이 오면 띄우고, 누르면 앱의 그 화면을 엶
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { /* 내용 없는 알림 */ }
  e.waitUntil(self.registration.showNotification(d.title || '새 소식이 있습니다', { body: d.body || '', tag: d.tag, icon: 'icon-192.png', badge: 'badge.png', lang: 'ko', data: { url: d.url } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const scope = self.registration.scope, d = e.notification.data || {}, hash = /^#[\w-]+$/.test(d.url || '') ? d.url : '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async ws => {
    const w = ws.find(w => w.url.startsWith(scope)); if (!w) return self.clients.openWindow(scope + hash);
    w.postMessage({ go: hash.slice(1), to: d.to }); return w.focus();
  }));
});
