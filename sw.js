/* App online aktualisieren. Unveränderliche Sprachpakete einmalig für beide Sprachen speichern. */
const CACHE='vokabeltrainer-lingoquest-27'
const app=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png']
const voices=['./jubel-v1.js','./audio-en-v1.js','./audio-fr-v1.js']
const paths=list=>new Set(list.map(f=>new URL(f,self.registration.scope).pathname))
const appPaths=paths(app),audioPaths=paths(voices)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(CACHE)
 await store.addAll([...app,...voices].map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const old=(await caches.keys()).filter(k=>k!==CACHE&&k.startsWith('vokabeltrainer-'))
 await Promise.all(old.map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||u.origin!==location.origin||(!appPaths.has(u.pathname)&&!audioPaths.has(u.pathname)))return
 event.respondWith((async()=>{
  const store=await caches.open(CACHE)
  const read=()=>store.match(req,{ignoreSearch:true})
  if(audioPaths.has(u.pathname)){
   const saved=await read()
   if(saved)return saved
  }
  let response
  try{response=await fetch(req,{cache:'no-store'})}catch{}
  if(response?.ok){
   try{await store.put(u.pathname,response.clone())}catch{}
   return response
  }
  return (await read())||(req.mode==='navigate'&&await store.match('./index.html'))||response||Response.error()
 })())
})
