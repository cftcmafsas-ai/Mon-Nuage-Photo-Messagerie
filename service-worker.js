const CACHE_NAME="mon-nuage-shell-v5";
const APP_SHELL=[
 "./index.html","./styles.css","./app.js","./mon-univers.js",
 "./manifest.webmanifest","./Logo%20Rodolphe%20arrondi.JPG",
 "./assets/contact-search.css","./assets/contact-search.js",
 "./assets/advanced-photo-tools.js","./assets/contact-actions.js",
 "./assets/photo-compare-worker.js","./assets/vcard-import.js","./assets/i18n.js"
];
const STATIC_PATHS=new Set(APP_SHELL.map(path=>new URL(path,self.location.href).pathname));
const INDEX_URL=new URL("./index.html",self.location.href).href;
function isPrivateOrApi(url,request){
 return request.method!=="GET"||
  request.headers.has("Authorization")||
  url.origin!==self.location.origin||
  /\/(?:auth|rest|functions|storage)\/v1\//i.test(url.pathname)||
  /supabase/i.test(url.hostname);
}
function isAppNavigation(request){
 return request.mode==="navigate"&&new URL(request.url).origin===self.location.origin;
}
self.addEventListener("install",event=>{
 event.waitUntil(caches.open(CACHE_NAME)
  .then(cache=>cache.addAll(APP_SHELL))
  .then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
 event.waitUntil(caches.keys()
  .then(keys=>Promise.all(keys.filter(key=>key.startsWith("mon-nuage-shell-")&&key!==CACHE_NAME).map(key=>caches.delete(key))))
  .then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
 const request=event.request,url=new URL(request.url);
 if(isPrivateOrApi(url,request))return;
 const navigation=isAppNavigation(request);
 if(!navigation&&!STATIC_PATHS.has(url.pathname))return;
 event.respondWith((async()=>{
  try{
   const response=await fetch(request);
   if(response.ok&&response.type==="basic"){
    const cache=await caches.open(CACHE_NAME);
    if(navigation){
     if(url.pathname===new URL("./",self.location.href).pathname||url.pathname===new URL("./index.html",self.location.href).pathname){
      await cache.put(INDEX_URL,response.clone());
     }
    }else{
     await cache.put(new URL(url.pathname,self.location.href).href,response.clone());
    }
   }
   return response;
  }catch(error){
   const cache=await caches.open(CACHE_NAME);
   if(navigation)return await cache.match(INDEX_URL)||Response.error();
   return await cache.match(new URL(url.pathname,self.location.href).href)||Response.error();
  }
 })());
});
