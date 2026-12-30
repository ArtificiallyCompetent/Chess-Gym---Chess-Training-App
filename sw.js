const VERSION='v1.5.1-piece-reselection';
const PREFIX='chess-gym-'+self.registration.scope+'-';
const CACHE=PREFIX+VERSION;
const PATHS=['./','./index.html','./openings.html','./mates.html','./tactics.html','./puzzle-bank.js','./gym.js','./e5-progress.js','./engine/engine-client.js','./analysis.html','./analysis-rules.js','./analysis-pieces.js','./analysis-engine.js','./analysis.js','./manifest.webmanifest','./manifest-v102.webmanifest','./assets/pawn-workout.webp','./assets/icon-192.png','./assets/icon-512.png','./assets/icon-512-maskable.png','./assets/icon-192-v102.png','./assets/icon-512-v102.png','./assets/icon-512-maskable-v102.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(PATHS.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(!url.href.startsWith(self.registration.scope)||url.origin!==self.location.origin)return;
  e.respondWith((async()=>{const cache=await caches.open(CACHE);const hit=await cache.match(e.request,{ignoreSearch:true});if(hit)return hit;const response=await fetch(e.request);if(response.ok&&/\/engine\/stockfish-18-lite-single\.(js|wasm)$/.test(url.pathname)){await cache.put(e.request,response.clone());}return response})());
});
