const C='fisikaku-v12';
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.open(C).then(async c=>{
  const h=await c.match(e.request),n=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
  return h||n;
 }));
});
