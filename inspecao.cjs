const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const root=process.env.BASE_URL||'http://127.0.0.1:8080/'
;(async()=>{
 const browser=await chromium.launch()
 try{
 const p=await browser.newPage()
 await p.addInitScript(()=>{
  window.metrics={cls:0}
  new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)metrics.cls+=e.value}).observe({type:'layout-shift',buffered:true})
  new PerformanceObserver(l=>{metrics.lcp=l.getEntries().at(-1).startTime}).observe({type:'largest-contentful-paint',buffered:true})
 })
 for(const [width,height] of [[320,640],[360,800],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1440,900],[1920,1080],[812,375]]){
  await p.setViewportSize({width,height})
  await p.goto(root)
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForTimeout(300)
  console.log(width,await p.evaluate(()=>metrics))
  await p.screenshot({path:'inicio'+width+'.png'})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Capa '+width)
 }
 for(const hash of ['','#lab','#guia-dado','#practice','#ohm','#code','#finish']){
  await p.goto(root+(hash?'Arduino%20do%20Zero.html'+hash:''))
  await p.waitForTimeout(300)
  await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const violations=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target]))
  console.log(hash||'Capa',JSON.stringify(violations))
  assert.deepEqual(violations,[])
  if(hash==='#guia-dado'){await p.setViewportSize({width:1366,height:768});await p.screenshot({path:'previsao-dado.png'})}
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
