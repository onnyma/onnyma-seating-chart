const prefix='seatmap-general:'+self.registration.scope+':';
const cacheName=prefix+'v2';
const assets=['index.html','pretendard-v1.woff2','excel-v1.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(assets);
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  url.search='';url.hash='';
  const target=url.href===self.registration.scope?assets[0]:url.href;
  if(!assets.includes(target))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    if(target===assets[0]){
      try {
        const response=await fetch(event.request);
        if(response.ok&&!response.redirected&&response.headers.get('content-type')?.includes('text/html')){
          await cache.put(target,response.clone()).catch(()=>{});
          return response;
        }
        return response;
      } catch {
        return (await cache.match(target))||Response.error();
      }
    }
    return (await cache.match(target))||fetch(event.request);
  })());
});
