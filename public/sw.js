const cacheName='baselinks-static-v1'
const assets=['/offline.html','/icons/mark-192.png','/fonts/vr.ttf']
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith('baselinks-static-')&&n!==cacheName).map(n=>caches.delete(n))))))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==self.location.origin)return
 if(e.request.mode==='navigate'){
 e.respondWith(fetch(e.request).catch(()=>caches.match('/offline.html')))
 }else if(assets.includes(url.pathname))e.respondWith(caches.match(e.request).then(response=>response||fetch(e.request)))
})
