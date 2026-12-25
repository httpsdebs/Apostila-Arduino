// Exercita o script da apostila e o motor sem depender do navegador.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const get=f=>fs.readFileSync(f,'utf8')
const elements={},events={},noop=()=>{}
const element=id=>elements[id]??={
 id,getBoundingClientRect:()=>({top:0}),offsetHeight:100,innerHTML:'',textContent:'',value:'',children:[],selectedIndex:0,style:{},dataset:{},
 classList:{toggle:noop,remove:noop},firstElementChild:{append:noop},querySelector:element,querySelectorAll:()=>[],
 addEventListener:noop,insertAdjacentHTML:noop,toggleAttribute:noop,setAttribute:noop,
 scrollIntoView:noop,focus:noop,contains:()=>false,getContext:()=>null
}
class Observer{observe(){} disconnect(){}}
const env={innerHeight:800,document:{body:element('body'),getElementById:element,querySelectorAll:()=>[],addEventListener:(key,f)=>(events[key]??=[]).push(f)},
 location:{hash:''},window:{scrollTo:noop,addEventListener:noop,removeEventListener:noop},
 IntersectionObserver:Observer,ResizeObserver:Observer,performance,clearTimeout:noop,setTimeout:(fn,ms)=>{env.next=fn;env.wait=ms;return 1},
 matchMedia:()=>({matches:false,addEventListener:noop}),console,assert}
const run=src=>vm.runInNewContext(src,env)
run(get(fs.existsSync('original.html')?'original.html':'Arduino do Zero.html').split('<script>')[1].split('</script>')[0])
run(get('motor.js'));run(get('bancada.js'))
run(`
 assert.equal(P.length,8)
 for(let j=0;j<8;j++){
  assert.ok(P[j].blocos.length&&P[j].pecas.length&&P[j].passos.length&&P[j].erros.length&&P[j].desafio)
  data.current=j
  for(let stage=0;stage<4;stage++){
   data.lessons[j].stage=stage
   render('lesson')
   if(stage)paint()
   assert.ok(lab.innerHTML.includes(P[j].nome))
  }
  console.log('Estação',j+1,P[j].nome)
 }
 render('home');render('map');render('review');render('index');render('kitView')
 for(let j=0;j<14;j++){$('catalog').selectedIndex=j;$('catalog').onchange();assert.ok($('partArt').innerHTML.includes('svg'))}
 render('ohm')
 $('ra').value=$('rb').value=300;$('volts').value=5
 lab.querySelector('.work').oninput()
 assert.match($('meter').innerHTML,/8.33 mA/)
 $('network').selectedIndex=1;lab.querySelector('.work').oninput()
 assert.match($('meter').innerHTML,/33.33 mA/)
 render('finish');render('code')
 for(const sample of samples)parseSketch(sample[2])
 for(const bad of ['alert(1);','delay(0);','analogWrite(9, 300);','digitalWrite(7, HIGH);','while(true){}','delay(-1);'])
  assert.throws(()=>parseSketch(samples[0][2].replace('delay(1000);',bad)))
`)
function sample(k){
 element('sampleName').selectedIndex=k;element('sampleName').onchange();element('runCode').onclick()
}
const on=(p,x)=>assert.ok(element('leds').innerHTML.includes('D'+p+' · '+x+'<'))
sample(0);on(13,255);env.next();on(13,0)
sample(1);on(13,0);element('button2').onclick({target:element('button2')});env.next();on(13,255)
sample(2);on(9,40);env.next();on(9,220)
sample(3)
for(const [pin,ms] of [[10,4000],[9,1500],[8,4000],[10,4000]]){
 for(const p of [8,9,10])on(p,pin===p?255:0)
 assert.equal(env.wait,ms);env.next()
}
console.log('14 peças, lei de Ohm, 4 sketches e 6 entradas inválidas verificados.')
