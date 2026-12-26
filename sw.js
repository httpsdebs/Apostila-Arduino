const prefix='arduino-zero:'+self.registration.scope+':'
const cacheName=prefix+'4'
const files=['./','index.html','Arduino%20do%20Zero.html','base.css','capa.css','bancada.css','tema.css','motor.js','bancada.js','questoes.js','estudo.js','aula.js','sessao.js','circuito.js','laboratorio.js','kit.js','pwa.js','fonts/archivo.ttf','vendor/qrcode.js','manifest.webmanifest','icon-192.png','icon-512.png',
"img/b_chip.webp","img/b_conn.webp","img/b_head.webp","img/b_pcb.webp","img/b_small.webp","img/board.webp","img/breadboard.webp","img/button.webp","img/buzzer.webp","img/display.webp","img/jumpers.webp","img/ldr.webp","img/led_g.webp","img/led_r.webp","img/led_y.webp","img/pot.webp","img/resistor.webp","img/rgb.webp","img/servo.webp","img/ultrasonic.webp"
]
const urls=new Set(files.map(path=>new URL(path,self.registration.scope).href))
async function download(){
 const cache=await caches.open(cacheName)
 await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})))
}
self.oninstall=e=>e.waitUntil(download())
self.onmessage=e=>{
 if(e.data==='activate')e.waitUntil(self.skipWaiting())
 if(e.data==='download')e.waitUntil(download().then(()=>e.ports[0].postMessage(true),()=>e.ports[0].postMessage(false)))
}
self.onactivate=e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})())
self.onfetch=e=>{
 const url=new URL(e.request.url)
 url.hash=''
 if(url.pathname.endsWith('/Arduino%20do%20Zero.html'))url.search=''
 if(e.request.method!=='GET'||!urls.has(url.href))return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  const cached=await cache.match(url.href)
  if(cached)return cached
  try{
   const response=await fetch(e.request)
   if(response.ok)await cache.put(url.href,response.clone())
   return response
  }catch{return new Response('Reabra a apostila com conexão para recuperar o material.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}})}
 })())
}
