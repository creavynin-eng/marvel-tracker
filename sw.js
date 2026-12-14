const C='mcg-v1',A=['./','index.html','style.css','app.js','data.js','manifest.webmanifest','assets/bw.jpg','assets/red.jpg','assets/comic.jpg','assets/dd.jpg','assets/deep.jpg','assets/icon-192.png','assets/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
e.respondWith(caches.match(e.request).then(r=>{const f=fetch(e.request).then(n=>{if(n.ok)caches.open(C).then(c=>c.put(e.request,n.clone()));return n}).catch(()=>r||caches.match('index.html'));return r||f}))});
