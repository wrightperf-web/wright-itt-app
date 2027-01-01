// Newest code when online, cached copy when offline. Raise VERSION with every release.
const VERSION='crown-v0.5.1',FILES=['./','game.js','expansion.js','stage.js','moves.js','battle.js','battle.css','manifest.json','icon-192.png','city.webp','field.webp','cast.webp','heroes.webp',...Array.from({length:10},(_,i)=>'u'+i+'.webp'),...Array.from({length:6},(_,i)=>'a'+i+'.webp')]
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))})
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('crown-')&&k!=VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
const r=e.request;if(r.method!='GET'||new URL(r.url).origin!=location.origin)return
if(/\.(webp|png)$/.test(new URL(r.url).pathname)){e.respondWith(caches.match(r).then(hit=>hit||fetch(r)));return}
e.respondWith(fetch(r,{cache:'no-cache'}).catch(()=>caches.match(r,{ignoreSearch:true}).then(hit=>hit||caches.match('./'))))})
