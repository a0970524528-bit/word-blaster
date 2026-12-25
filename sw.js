// 讓遊戲沒網路時也打得開：有網路就拿最新版，沒網路或太慢就用上次存的。不經手試算表的連線。
const NAME = 'ea-8', FILES = ['./', 'index.html', 'words.json', 'manifest.json', 'icon-180.png', 'icon-512.png', 'css/style.css', ...['config', 'words', 'questions', 'logic', 'grammar', 'core', 'art', 'icons', 'store', 'sound', 'world', 'teacher', 'pair', 'lib/three.min', 'view3d', 'game'].map(n => `js/${n}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ea-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  const old = () => caches.open(NAME).then(c => c.match(r, { ignoreSearch: true })).then(x => x || (r.mode === 'navigate' ? caches.match(new URL('index.html', self.registration.scope).href) : undefined));
  const net = fetch(u.href, { cache: 'no-cache' }).then(x => { if (x.ok) { const k = x.clone(); caches.open(NAME).then(c => c.put(u.origin + u.pathname, k)); } return x; });
  e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(no, 4000))]).catch(() => old().then(x => x || net)));
});