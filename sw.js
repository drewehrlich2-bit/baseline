/* Baseline offline worker. Bump VERSION with every upload so phones pick up the new files. */
const VERSION = "baseline-2026-12-20b";
const FILES = ["./", "./index.html", "./firebase-sdk.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", e=>{
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(u=>new Request(u, {cache:"reload"})))));
});
self.addEventListener("activate", e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("message", e=>{ if(e.data==="skipWaiting") self.skipWaiting(); });
self.addEventListener("fetch", e=>{
  const req = e.request;
  if(req.method!=="GET") return;
  const url = new URL(req.url);
  if(url.origin!==location.origin) return; /* Firebase traffic goes straight to the network */
  if(req.mode==="navigate"){
    /* The app shell, with or without ?watch=… on the address */
    e.respondWith(caches.match("./index.html", {ignoreSearch:true}).then(r=>r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, {ignoreSearch:true}).then(r=>r || fetch(req)));
});
