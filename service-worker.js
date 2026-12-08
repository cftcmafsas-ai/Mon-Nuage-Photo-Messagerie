const CACHE_NAME="mon-nuage-shell-v2";
const APP_SHELL=[
 "./","./index.html","./styles.css","./app.js","./mon-univers.js",
 "./manifest.webmanifest","./Logo%20Rodolphe%20arrondi.JPG",
 "./assets/contact-search.css","./assets/contact-search.js",
 "./assets/advanced-photo-tools.js","./assets/contact-actions.js",
 "./assets/photo-compare-worker.js","./assets/vcard-import.js"
];
self.addEventListener("install",event=>{
 event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("mon-nuage-shell-")&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET")return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 event.respondWith(fetch(request).then(response=>{
  if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}
  return response;
 }).catch(()=>caches.match(request).then(cached=>cached||caches.match("./index.html"))));
});
