const CACHE = "challenger-v3";
const CORE = ["./", "./index.html", "./assets/challenger-hero.jpg"];
self.addEventListener("install", function(e){ e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(CORE);}).then(function(){ return self.skipWaiting();}));});
self.addEventListener("activate", function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k!==CACHE && (k.indexOf("challenger-")===0 || (k.length===10 && /-v\d$/.test(k)));}) /* second clause: the pre-rename cache */.map(function(k){ return caches.delete(k);}));}).then(function(){ return self.clients.claim();}));});
self.addEventListener("fetch", function(e){
  if (e.request.method!== "GET") return;
  /* Map tiles are unbounded — never runtime-cache them. */
  if (e.request.url.indexOf("tile.openstreetmap.org")>=0) return;
  e.respondWith(caches.match(e.request).then(function(hit){
    return hit || fetch(e.request).then(function(res){
      if (res && (res.ok || res.type==="opaque")){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, copy);});
      }
      return res;
}).catch(function(){ return caches.match("./index.html");});
}));
});
