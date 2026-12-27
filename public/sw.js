// App files: pehle network, warna cache. Puzzles/engine: pehle cache.
const C='baazi-5',CORE=['./','index.html','css/app.css','css/cg-base.css','css/cg-pieces.css','css/pieces.css','fonts/hanken.woff2','manifest.webmanifest','vendor/chess.js','vendor/chessground.js','data/openings.json','data/p/index.json',...['app','engine','board','coach','ui','puzzles','play','analysis','learn','content','content-en','avatar','look','store','merge','sync'].map(f=>`js/${f}.js`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||u.origin!=location.origin||u.pathname.startsWith('/api/'))return;const heavy=/\/(data\/p|vendor|fonts|pieces)\//.test(u.pathname);
  const net=()=>fetch(r).then(x=>{if(x.ok&&x.status==200){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x});
  e.respondWith(heavy?caches.match(r).then(m=>m||net()):net().catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode=='navigate'?caches.match('index.html'):Response.error()))))});
