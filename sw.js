/* Baseline offline worker.
   The app opens from this cache with no connection. When online, the browser checks this
   file for changes; a new VERSION downloads in the background and waits until you tap
   "Update now" in the app, so an update never interrupts a workout. Your log is not in
   this cache: it lives in the app's own storage and is never touched by an update. */
const VERSION = "bg-2026-12-15a";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./firebase-sdk.js"];

self.addEventListener("install", e=>{
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)));
});
self.addEventListener("activate", e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==VERSION).map(k=>caches.delete(k)))));
});
self.addEventListener("message", e=>{ if(e.data==="skipWaiting") self.skipWaiting(); });
self.addEventListener("fetch", e=>{
  const req = e.request;
  if(req.method!=="GET") return;
  const url = new URL(req.url);
  if(url.origin!==self.location.origin) return;
  if(req.mode==="navigate"){
    e.respondWith(caches.open(VERSION).then(c=>c.match("./index.html")).then(hit=>hit || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req, {ignoreSearch:true}).then(hit=>hit || fetch(req)));
});
