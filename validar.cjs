const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const origin=process.env.BASE_URL||'http://localhost:8080/'
const sizes=[[320,640],[360,800],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1440,900],[1920,1080]]
async function main(){
 const browser=await chromium.launch({args:['--disable-webgl']})
 try{
  const errors=[]
  for(const [width,height] of sizes){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:width===320?'reduce':'no-preference'})
   p.setDefaultTimeout(6000)
   p.on('pageerror',e=>errors.push(String(e)))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   const click=async s=>{const el=p.locator(s).first();if(!await el.isVisible()&&await p.locator("#menu").isVisible())await p.click("#menu");await el.click()}
   const shot=async name=>{
    await p.screenshot({path:name+'-'+width+'.png'})
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))errors.push('Largura '+width+' '+name)
   }
   for(const prefix of ['anterior/','']){
    if(prefix) await p.route("https://fonts.**",r=>r.fulfill({body:"",contentType:"text/css"}))
    await p.goto(origin+prefix+'Arduino%20do%20Zero.html')
    await p.waitForSelector('#lab h1')
    await p.waitForTimeout(prefix?100:2100)
    await shot(prefix?'anterior':'abertura')
   }
   await click('#explorer summary');await p.waitForTimeout(200)
   await p.locator('#explorer').scrollIntoViewIfNeeded();await shot('placa')
   await click('#leftB');await click('#assemble')
   await p.evaluate(()=>scrollTo(0,0))
   await click('[data-inside="index"]')
   await p.fill('#findBook','semaforo')
   await click('[data-section="semaforo"]')
   await shot('leitura')
   await click('#semaforo [data-inside^="read"]')
   await p.reload()
   assert.match(await p.locator('#semaforo [data-inside^="read"]').innerText(),/Concluído/)
   await click('#bar [data-go="home"]')
   await click('[data-inside="ohm"]')
   assert.match(await p.innerText('#meter'),/8.33 mA/)
   await p.selectOption('#network',{index:1})
   assert.match(await p.innerText('#meter'),/33.33 mA/)
   await click('[data-inside="kitView"]')
   for(let j=0;j<14;j++)await p.selectOption('#catalog',{index:j})
   await click('#bar [data-inside="code"]')
   for(let j=0;j<4;j++){
    await p.selectOption('#sampleName',{index:j})
    await click('#runCode');await click('#pauseCode')
    assert.match(await p.innerText('#errCode'),/Pausado/)
   }
   await click('#restart');await shot('codigo')
   await p.fill('#sourceEdit','alert(1);');await click('#runCode')
   assert.match(await p.innerText('#errCode'),/Linha 1/)
   for(let j=0;j<8;j++){
    await click('#bar [data-go="map"]')
    await click('[data-act="open'+j+'"]')
    const answer=await p.evaluate(j=>tasks[j][2],j)
    await click('[data-act="answer'+answer+'"]')
    await p.waitForSelector('#output')
    if(!j){
     await click('[data-act="power"]')
     await click('[data-act="power"]')
     await click('[data-act="step"]')
     assert.match(await p.innerText('#output'),/amarelo · 1.5 s/)
     await click('[data-act="reset"]')
    }else{
     const control=p.locator('#panel button,#panel input').first()
     if(await control.evaluate(e=>e.tagName==='INPUT'))await control.press('ArrowRight')
     else await control.click()
    }
    await shot('projeto'+j)
   }
   await click('#bar [data-inside="finish"]')
   await shot('conclusao')
   await p.setViewportSize({width:height,height:width})
   await shot('rotacao')
   await p.close()
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
