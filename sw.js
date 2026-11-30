// Legacy URL bridge. Never delete project databases or existing offline caches.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('message',event=>{if(event.data?.type==='CHECK_LEGACY_BRIDGE'&&event.ports[0])event.ports[0].postMessage({bridge:true});});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!event.request.url.startsWith(self.registration.scope))return;
 const fallback=async()=>{
  const keys=(await caches.keys()).filter(k=>k.startsWith('project-desk:'+self.registration.scope+':')&&!k.endsWith(':ai-runtime-v1'));
  for(const key of keys.reverse()){const cache=await caches.open(key);const saved=await cache.match(event.request.mode==='navigate'?new URL('./index.html',self.registration.scope).href:event.request);if(saved)return saved;}
  return new Response('Reconnect to open Project Desk Web. Your local workspace has not been removed.',{headers:{'Content-Type':'text/plain'}});
 };
 if(self.navigator.onLine===false){event.respondWith(fallback());return;}
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4000);
 event.respondWith(fetch(event.request,{signal:controller.signal}).then(response=>{if(!response.ok)throw new Error('Legacy hosting unavailable');return response;}).catch(fallback).finally(()=>clearTimeout(timer)));
});