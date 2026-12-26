'use strict'
;(()=>{
 const teacher=sessionMode==='aula'
 const prefs=document.createElement('details')
 prefs.id='prefs'
 prefs.innerHTML=`<summary>Configurações${temporary?' · sessão temporária':''}</summary>
 <label><input type="checkbox" id="dark"> Leitura escura</label>
 <label><input type="checkbox" id="large"> Texto maior</label>
 <label><input type="checkbox" id="space"> Mais espaçamento</label>
 <label><input type="checkbox" id="still"> Reduzir movimento</label>
 <label>Placa <select id="quality"><option>Automático</option><option>Econômico</option><option>Equilibrado</option><option>Alto</option></select></label>
 <a href="${temporary?'?':'?modo=visitante'}#home">${temporary?'Sair da sessão temporária':'Estudar como visitante'}</a>`
 bar.after(prefs)
 for(const key of ['dark','large','space','still','quality']){
  const input=$(key)
  const quality=key==='quality'
  try{
   if(quality)input.selectedIndex=Number(storage.getItem('pref-'+key))||0
   else input.checked=storage.getItem('pref-'+key)==='true'
  }catch{}
  function apply(){
   if(quality)document.body.dataset.quality=input.selectedIndex
   else document.body.classList.toggle(key,input.checked)
  }
  apply()
  input.onchange=()=>{
   apply()
   try{storage.setItem('pref-'+key,quality?input.selectedIndex:input.checked)}catch{}
   if($('pcb'))$('pcb').adjust?.('refresh')
  }
 }
 for(const chapter of chapters){
  const notes=document.createElement('details')
  notes.className='notes'
  notes.innerHTML='<summary>Favorito e anotações</summary><label><input type="checkbox"> Favoritar capítulo</label><label>Notas neste navegador<textarea maxlength="4000"></textarea></label><output></output>'
  const star=notes.querySelector('input'),text=notes.querySelector('textarea')
  const key='notas-'+chapter.id
  try{
   star.checked=storage.getItem('star-'+chapter.id)==='true'
   text.value=storage.getItem(key)||''
  }catch{}
  notes.oninput=()=>{
   try{
    storage.setItem(key,text.value)
    storage.setItem('star-'+chapter.id,star.checked)
    notes.querySelector('output').textContent=temporary?'Somente nesta sessão':'Salvo no navegador'
   }catch{notes.querySelector('output').textContent='Não foi possível salvar.'}
  }
  chapter.append(notes)
 }
 if(!teacher)return
 document.body.classList.add('present')
 bar.querySelector('[data-inside=mode]').textContent='Sair da apresentação'
 const panel=document.createElement('aside')
 panel.id='teacher'
 panel.innerHTML=`<label>Projeto <select id="quick">${P.map(p=>'<option>'+p.nome+'</option>').join('')}</select></label>
 <button id="full">Tela cheia</button><button id="qr">QR da atividade</button>
 <output id="clock">00:00</output> <button id="play">Iniciar</button><button id="zero">Zerar</button>
 <label>Minutos <input id="minutes" type="number" min="0" max="180" value="0"></label>
 <details><summary>Pergunta da aula</summary><p id="question"></p><details><summary>Revelar explicação</summary><p id="why"></p></details></details>
 <dialog id="qrDialog"><div></div><form method="dialog"><button>Fechar</button></form></dialog>`
 prefs.after(panel)
 function sync(){
  $('quick').selectedIndex=data.current
  $('question').textContent=tasks[data.current][0]
  $('why').textContent=tasks[data.current][3]
  panel.querySelectorAll('details').forEach(el=>el.open=false)
 }
 sync()
 window.addEventListener('hashchange',sync)
 document.addEventListener('click',e=>{if(e.target.closest('[data-act^=open]'))sync()})
 $('quick').onchange=e=>{navigate('guia-'+P[e.target.selectedIndex].id);sync()}
 document.addEventListener('keydown',e=>{
  if(e.target.matches('input,select,textarea,button')||e.altKey||e.ctrlKey||$('qrDialog').open)return
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
   $('quick').selectedIndex=(data.current+(e.key==='ArrowRight'?1:7))%8
   $('quick').onchange({target:$('quick')})
  }
 })
 $('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{$('full').textContent='Use tela cheia do navegador'}
 }
 $('qr').onclick=async()=>{
  const dialog=$('qrDialog'),box=dialog.querySelector('div')
  dialog.showModal()
  const url=location.origin+location.pathname+'#guia-'+P[data.current].id
  box.textContent=url
  try{
   if(!window.qrcode)await new Promise((resolve,reject)=>{
    const s=document.createElement('script')
    s.src='vendor/qrcode.js';s.onload=resolve;s.onerror=reject;document.head.append(s)
   })
   const qr=qrcode(0,'M')
   qr.addData(url);qr.make()
   box.insertAdjacentHTML('afterbegin',qr.createSvgTag({cellSize:6,margin:24}))
  }catch{box.textContent='Use o endereço direto '+url}
 }
 let elapsed=0,start=null,interval
 function pause(){
  if(start!==null)elapsed+=performance.now()-start
  start=null;clearInterval(interval);$('play').textContent='Continuar'
 }
 function paintTime(){
  const limit=60000*Math.max(0,Math.min(180,Number($('minutes').value)||0))
  const t=elapsed+(start===null?0:performance.now()-start)
  const seconds=limit?Math.max(0,Math.ceil((limit-t)/1000)):Math.floor(t/1000)
  $('clock').textContent=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
  if(limit&&t>=limit)pause()
 }
 $('play').onclick=()=>{
  if(start!==null)return pause()
  start=performance.now();interval=setInterval(paintTime,200);$('play').textContent='Pausar'
 }
 $('minutes').oninput=$('zero').onclick=()=>{pause();elapsed=0;paintTime();$('play').textContent='Iniciar'}
})()
