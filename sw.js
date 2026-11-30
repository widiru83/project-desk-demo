// Legacy URL bridge. Never delete project databases or existing offline caches.
const PRESERVED_CACHE='project-desk-legacy-offline:'+self.registration.scope;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 // Finish copying response bodies before replacing the worker that cached them.
 // Browser AI/model caches are deliberately excluded from this small app-shell handover.
 try {
  const keys=(await caches.keys()).filter(k=>k.startsWith('project-desk:'+self.registration.scope+':')&&!k.endsWith(':ai-runtime-v1'));
  const preserved=await caches.open(PRESERVED_CACHE);
  for(const key of keys){const cache=await caches.open(key);for(const request of await cache.keys()){const response=await cache.match(request);if(response?.status===200){const bytes=await response.arrayBuffer();const headers=new Headers(response.headers);headers.delete('Content-Encoding');headers.delete('Content-Length');headers.delete('Transfer-Encoding');await preserved.put(request,new Response(bytes,{status:200,headers}));}}}
 } catch { /* Existing caches and all workspace databases remain untouched. */ }
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('message',event=>{if(event.data?.type==='CHECK_LEGACY_BRIDGE'&&event.ports[0])event.ports[0].postMessage({bridge:true});});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!event.request.url.startsWith(self.registration.scope))return;
 const fallback=async()=>{
  const keys=(await caches.keys()).filter(k=>k.startsWith('project-desk:'+self.registration.scope+':')&&!k.endsWith(':ai-runtime-v1'));
  for(const key of [PRESERVED_CACHE,...keys.reverse()]){const cache=await caches.open(key);const saved=await cache.match(event.request.mode==='navigate'?new URL('./index.html',self.registration.scope).href:event.request);if(saved)return saved;}
  return new Response('Reconnect to open Project Desk Web. Your local workspace has not been removed.',{headers:{'Content-Type':'text/plain'}});
 };
 if(self.navigator.onLine===false){event.respondWith(fallback());return;}
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4000);
 event.respondWith(fetch(event.request,{signal:controller.signal}).then(response=>{if(!response.ok)throw new Error('Legacy hosting unavailable');return response;}).catch(fallback).finally(()=>clearTimeout(timer)));
});