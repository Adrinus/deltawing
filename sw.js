const root=self.registration.scope
const prefix='delta-wing:'+root+':'
const version=prefix+'10'
const files=['index.html','three.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'].map(f=>new URL(f,root).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url)
 url.search=''
 if(req.method!=='GET')return
 const key=url.href===root?files[0]:url.href
 if(!files.includes(key))return
 e.respondWith((async()=>{
  const c=await caches.open(version)
  try{
   const response=await fetch(req)
   if(response.ok&&!response.redirected){
    await c.put(key,response.clone()).catch(()=>{})
    return response
   }
   return await c.match(key)||response
  }catch{return await c.match(key)||Response.error()}
 })())
})
