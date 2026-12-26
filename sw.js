'use strict';
const base = self.registration.scope;
const tag = 'safetylab-web:'+base+':';
const cacheName = tag+'1';
const files = ['./','./app.webmanifest','./icon-192.png','./icon-512.png'].map(p=>new URL(p,base).href);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(tag)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req = event.request;
  if(req.method!=='GET'||!req.url.startsWith(base))return;
  const url = new URL(req.url);
  url.search=''; url.hash='';
  const key = url.href===new URL('index.html',base).href?base:url.href;
  if(!files.includes(key))return;
  event.respondWith((async()=>{
    try{
      const res=await fetch(req);
      if(res.ok&&!res.redirected){
        try{const cache=await caches.open(cacheName);await cache.put(key,res.clone())}catch{}
      }
      return res;
    }catch(err){
      const stored=await caches.match(key,{cacheName});
      if(stored)return stored;
      throw err;
    }
  })());
});

