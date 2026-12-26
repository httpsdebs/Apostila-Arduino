const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const root=process.env.BASE_URL||'http://127.0.0.1:8080/'
const book=root+'Arduino%20do%20Zero.html'
async function run(){
 const browser=await chromium.launch({args:['--disable-webgl']})
 const context=await browser.newContext({viewport:{width:1366,height:768},reducedMotion:'reduce',recordVideo:{dir:'.'}})
 const p=await context.newPage()
 p.setDefaultTimeout(5500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const shot=name=>p.screenshot({path:name+'.png'})
 const visit=async hash=>{
  await p.goto(book+'#'+hash)
  await p.waitForFunction(hash=>location.hash==='#'+hash&&document.body.dataset.view===(hash.startsWith('guia-')?'lesson':hash),hash)
 }
 const click=id=>p.click('[data-act="'+id+'"]')
 const output=async re=>assert.match(await p.innerText('#output'),re)
 const change=(value,selector='[data-channel="0"]')=>p.locator(selector).evaluate((el,x)=>{
  el.value=x
  el.dispatchEvent(new Event('input',{bubbles:true}))
 },value)
 try{
  await p.goto(root)
  await p.evaluate(()=>document.fonts.ready)
  await shot('vitrine')
  assert.equal(await p.isVisible('#resume'),false)
  await p.click('.hero .btn')
  await p.waitForSelector('[data-act=answer1]')
  await click('answer1')
  await click('step');await output(/verde · 4 s/)
  await click('adjust');await click('yellow');await click('step');await output(/amarelo · 2 s/)
  await click('check')
  await p.waitForSelector('[data-act=retry0]')
  console.log('Semáforo ajustado')
  const projects=['piano','missao','dimmer','pixel','dado','re','garra']
  for(const [j,id] of projects.entries()){
   await visit('guia-'+id)
   await click('answer'+[0,1,0,1,0,1,0][j])
   await p.waitForSelector('#output')
   switch(id){
    case 'piano':await click('note2');await output(/D4 LOW.*330 Hz/);break
    case 'missao':await change(500);await output(/silêncio/);await change(499);await output(/1000 Hz/);break
    case 'dimmer':await change(512);await output(/127.*49.8%/);break
    case 'pixel':await change(0);await change(255,'[data-channel="1"]');await change(255,'[data-channel="2"]');await output(/0, 255, 255/);break
    case 'dado':await click('roll');await output(/[1-6] → DCBA/);break
    case 're':await change(20);await output(/rápido/);await change(51);await output(/silêncio/);break
    case 'garra':await click('grip');await output(/40°/);await click('grip');await output(/90°/);break
   }
   await click('adjust')
   if(id==='dado')await change(await p.locator('#output svg path[stroke="#ff664f"]').count(),'[data-channel="1"]')
   await click('check')
   await p.waitForSelector('[data-act=retry'+(j+1)+']')
   console.log(id,'concluído')
  }
  await visit('lab')
  await p.click('#example');await p.check('#switch')
  assert.match(await p.innerText('#diagnosis'),/10\.00 mA/)
  await p.click('#undo');assert.match(await p.innerText('#diagnosis'),/GND/)
  await p.click('#redo');await shot('fios')
  await visit('ohm')
  await p.check('#openCircuit')
  assert.match(await p.innerText('#meter'),/I = V \/ R = 0\.00 mA[\s\S]*0\.00 mW/)
  await p.uncheck('#openCircuit')
  assert.match(await p.innerText('#meter'),/8.33 mA/)
  await visit('code')
  await p.click('#stepCode')
  assert.match(await p.innerText('#errCode'),/pinMode/)
  const draft=await p.inputValue('#sourceEdit')+'\n// teste'
  await p.fill('#sourceEdit',draft)
  await p.reload()
  assert.equal(await p.inputValue('#sourceEdit'),draft)
  await p.click('#restore')
  await p.click('#runCode');await p.click('#pauseCode')
  assert.match(await p.innerText('#serialOut'),/0 ms · 1/)
  await p.click('#cleanSerial');assert.equal(await p.innerText('#serialOut'),'')
  assert.notEqual(await p.inputValue('#sourceEdit'),draft)
  await visit('kitView')
  for(const n of [0,2,6,7,11,12,13]){
   await p.selectOption('#catalog',{index:n})
   const prev=await p.innerText('#reading')
   await p.locator('#experiment input[type=range]').first().press('ArrowRight')
   assert.notEqual(await p.innerText('#reading'),prev)
  }
  await visit('practice')
  await p.click('[data-question="5"]')
  await p.fill('#answer input','15')
  await p.click('#answer button')
  assert.match(await p.innerText('#result'),/Tente/)
  await p.fill('#answer input','1500,0')
  await p.click('#answer button')
  assert.match(await p.innerText('#result'),/Correto/)
  await shot('diagnostico')
  await visit('finish')
  assert.match(await p.innerText('#stats'),/2 tentativas · 1 acertos · 1 erros/)
  const [file]=await Promise.all([p.waitForEvent('download'),p.click('#json')])
  const buffer=fs.readFileSync(await file.path())
  const upload=buffer=>p.setInputFiles('#import',{name:'registro.json',mimeType:'application/json',buffer})
  await upload(Buffer.from('{}'))
  await p.waitForSelector('#importMsg:not(:empty)')
  await p.evaluate(()=>localStorage.removeItem('arduino-pratica-v1'))
  p.once('dialog',d=>d.accept())
  await Promise.all([p.waitForEvent('load'),upload(buffer)])
  assert.match(await p.innerText('#stats'),/2 tentativas/)
  await p.goto(book+'?modo=aula#guia-semaforo')
  await p.waitForSelector('[data-act=answer1]')
  await p.click('#qr');await p.waitForSelector('#qrDialog svg');await shot('aula')
  await p.keyboard.press('Escape')
  await p.goto(root)
  await p.evaluate(()=>navigator.serviceWorker.ready)
  await context.setOffline(true)
  await p.reload()
  await p.waitForSelector('#resume')
  await visit('practice')
  await p.waitForSelector('#answer')
  await shot('offline')
  assert.deepEqual(errors,[])
  console.log('Kit, edição, prática, importação, apresentação e offline OK')
 }catch(e){console.error(errors);await shot('falha');throw e}
 finally{await context.close();await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
