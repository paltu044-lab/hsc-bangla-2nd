const C='bangla2-cache-v4';
const F=['./','index.html','style.css','app.js','questions.json','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bangla2-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// অনলাইনে নতুন ফাইল আনে, অফলাইনে ক্যাশ থেকে দেয়
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
