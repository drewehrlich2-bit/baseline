/* Baseline service worker. Bump VERSION with every upload so phones and iPads pick up the new app. */
const VERSION = "baseline-2026-12-29b";
const SHELL = ["./", "index.html", "sw.js", "firebase-sdk.js", "manifest.webmanifest"];

self.addEventListener("install", e=>{
  /* Each file is cached on its own, so one missing file can't block the update. */
  e.waitUntil(caches.open(VERSION).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u, {cache:"reload"})).catch(()=>{})))));
});
self.addEventListener("activate", e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
/* The app's "Update now" button sends this. */
self.addEventListener("message", e=>{ if(e.data==="skipWaiting" || (e.data && e.data.type==="skipWaiting")) self.skipWaiting(); });

self.addEventListener("fetch", e=>{
  const req = e.request, url = new URL(req.url);
  if(req.method!=="GET" || url.origin!==location.origin) return; /* Firebase and other sites go straight to the network */
  if(req.mode==="navigate"){
    /* The page itself: cached copy first so the app opens offline; the new version arrives through the update flow. */
    e.respondWith(caches.open(VERSION).then(c=>c.match("index.html").then(hit=>hit || fetch(req).then(r=>{ if(r.ok) c.put("index.html", r.clone()); return r; }))).catch(()=>caches.match("index.html")));
    return;
  }
  /* Everything else on the site (icons, manifest, sync code): cached copy, refreshed in the background. */
  e.respondWith(caches.open(VERSION).then(c=>c.match(req).then(hit=>{
    const net = fetch(req).then(r=>{ if(r.ok) c.put(req, r.clone()); return r; }).catch(()=>hit);
    return hit || net;
  })));
});
