'use strict';
const PREFIX='recomp-shell-';
const CACHE=PREFIX+'v1';
const files=['./index.html','./app.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
const paths=new Set(files.map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(files.map(path=>new Request(path,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(key=>key.startsWith(PREFIX)&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  const path=new URL(req.url);path.search='';
  const entry=new URL('./index.html',self.registration.scope).href;
  if(req.mode==='navigate'&&(path.href===self.registration.scope||path.href===entry)){
    event.respondWith(caches.open(CACHE).then(cache=>cache.match(entry)).then(hit=>hit||fetch(req)));
  }else if(paths.has(path.href)){
    event.respondWith(caches.open(CACHE).then(cache=>cache.match(path.href)).then(hit=>hit||fetch(req)));
  }
});
