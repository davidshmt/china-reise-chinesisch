const prefix='reise-zh-', version=prefix+'1'
const files=['./','index.html','app.js','style.css','manifest.json','icon.png','data/lessons.json']
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil((async()=>{
 for(const k of await caches.keys()) if(k.startsWith(prefix)&&k!==version) await caches.delete(k)
 await clients.claim()
})())
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(!files.some(f=>new URL(f,self.registration.scope).href===url.origin+url.pathname))return
 e.respondWith((async()=>{
  const c=await caches.open(version)
  if(url.pathname.endsWith('/lessons.json')){
   try{
    const r=await fetch(e.request,{cache:'no-cache',signal:AbortSignal.timeout(2500)})
    if(r.ok&&Array.isArray(await r.clone().json())){await c.put(e.request,r.clone());return r}
   }catch{}
  }
  return (await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)
 })())
}
