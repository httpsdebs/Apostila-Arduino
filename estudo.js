'use strict'
function download(name,content,type){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([content],{type}))
 a.download=name
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
const historyKey='arduino-pratica-v1'
function validAttempts(rows){
 return Array.isArray(rows)&&rows.length<=2000&&rows.every(r=>
  Number.isInteger(r?.id)&&r.id>=0&&r.id<56&&typeof r.ok==='boolean'&&Number.isSafeInteger(r.time)&&r.time>=0&&r.time<=8640000000000000)
}
let attempts=[]
try{
 const saved=JSON.parse(sessionStore.getItem(historyKey))
 if(validAttempts(saved))attempts=saved
}catch{}
function practice(){
 const last=new Map(attempts.map(r=>[r.id,r.ok]))
 let id=0
 lab.innerHTML='<h1 tabindex="-1">Exercícios</h1><label>Projeto <select id="topic">'+P.map(p=>'<option>'+p.nome+'</option>').join('')+'</select></label><div id="questions" class="row"></div><section id="problem"></section>'+action('finish','Meu progresso')
 lab.querySelector('h1').focus()
 function show(index){
  id=index
  const j=Math.floor(id/7),k=id%7,repair=k>=5
  $('topic').selectedIndex=j
  const [prompt,body,solution,hint,why]=banco[j][k]
  const choices=typeof body==='string'&&!repair?body.split('|'):null
  const answer=repair?solution:choices?choices[0]:body
  if(choices)choices.push(...choices.splice(0,1+id%(choices.length-1)))
  $('questions').innerHTML=banco[j].map((_,x)=>{
   const n=j*7+x
   return `<button data-question="${n}" aria-pressed="${n===id}">${x<5?'Questão '+(x+1):'Erro '+(x-4)}${last.has(n)?last.get(n)?' ✓':' · rever':''}</button>`
  }).join('')
  $('problem').innerHTML=`<p>${repair?'Encontre o erro':'Questão '+(k+1)} · ${k<3?'Básico':k<5?'Intermediário':'Avançado'} · ${P[j].tag}</p>
  <h2 tabindex="-1">${esc(prompt)}</h2><form id="answer">
  ${repair?'<pre>'+esc(body)+'</pre><label>Minha hipótese<textarea maxlength="500"></textarea></label>':''}
  ${choices?choices.map(c=>'<label><input required type="radio" name="value" value="'+esc(c)+'"> '+esc(c)+'</label>').join(''):'<label>Valor numérico <input name="value" inputmode="decimal" maxlength="16" required></label>'}
  <button class="primary">Testar resposta</button> ${repair?'<button type="button" id="hint">Pedir dica</button>':''}</form>
  <p role="status" id="result"></p><button id="advance">Próxima atividade</button> ${jump(P[j].id,'Consultar montagem')}`
  let hints=0,solved=false
  if(repair)$('hint').onclick=()=>{$('result').textContent=++hints===1?hint:hint+' '+why}
  $('advance').onclick=()=>show((id+1)%56)
  $('answer').onsubmit=e=>{
   e.preventDefault()
   if(solved)return
   const raw=new FormData(e.target).get('value').trim().replace(',','.')
   const ok=choices?raw===answer:/^[+-]?\d+(\.\d+)?$/.test(raw)&&Number(raw)===answer
   solved=ok
   last.set(id,ok)
   attempts.push({id,ok,time:Date.now()})
   attempts=attempts.slice(-2000)
   $('result').textContent=ok?'Correto. '+(repair?why:solution):'Tente novamente. '+(repair?hint:solution)
   if(ok)e.target.querySelector('button').disabled=true
   try{storage.setItem(historyKey,JSON.stringify(attempts))}catch{$('result').textContent+=' Registro temporário.'}
  }
 }
 $('topic').onchange=e=>show(e.target.selectedIndex*7)
 $('questions').onclick=e=>{if(e.target.dataset.question)show(+e.target.dataset.question)}
 show(Number.isInteger(practice.review)?practice.review:0)
 delete practice.review
}
function report(){
 const last=new Map(attempts.map(r=>[r.id,r.ok]))
 const solved=[...last].filter(([,ok])=>ok).map(([id])=>id)
 const bugs=solved.filter(n=>n%7>=5).length
 const right=attempts.filter(r=>r.ok).length
 const missed=[...last].filter(([,ok])=>!ok).map(([id])=>id)
 const stats=document.createElement('section')
 stats.id='stats'
 stats.innerHTML=`<h2>Meu progresso</h2><p>Registro local informal e editável. Não comprova avaliação oficial. Histórico das últimas 2.000 respostas.</p>
 <p>${attempts.length} tentativas · ${right} acertos · ${attempts.length-right} erros</p>
 <p>${solved.length-bugs}/40 questões · ${bugs}/16 diagnósticos</p>
 <p>${[bugs&&'Caçador de bugs',data.lessons[0].stage===3&&'Mestre do tempo',data.lessons[3].stage===3&&'Especialista em PWM'].filter(Boolean).join(' · ')}</p>
 ${missed.map(id=>'<button data-review="'+id+'">Rever '+P[Math.floor(id/7)].nome+' · '+(id%7+1)+'</button>').join('')}
 ${action('practice','Exercícios')}
 <details><summary>Histórico</summary><ol>${attempts.slice().reverse().map(r=>'<li>'+new Date(r.time).toLocaleString('pt-BR')+' · '+P[Math.floor(r.id/7)].nome+' / '+(r.id%7+1)+' · '+(r.ok?'Acerto':'Erro')+'</li>').join('')}</ol></details>
 <button id="json">Exportar JSON</button> <button id="csv">Exportar CSV</button> <button id="print">Imprimir / PDF</button>
 <label>Importar progresso JSON <input type="file" id="import" accept=".json"></label><p role="status" id="importMsg"></p>`
 lab.querySelector('header').after(stats)
 stats.onclick=e=>{
  if(e.target.dataset.review){practice.review=+e.target.dataset.review;navigate('practice')}
 }
 $('json').onclick=()=>download('progresso.json',JSON.stringify({version:1,data,read:[...read],attempts}),'application/json')
 $('csv').onclick=()=>download('atividades.csv',['data;projeto;atividade;acerto',...attempts.map(r=>[new Date(r.time).toISOString(),P[Math.floor(r.id/7)].id,r.id%7+1,Number(r.ok)].join(';'))].join('\r\n'),'text/csv;charset=utf-8')
 $('print').onclick=()=>window.print()
 $('import').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  try{
   if(file.size>256000)throw Error()
   const row=JSON.parse(await file.text())
   if(row.version!==1||!m.valid(row.data)||!validAttempts(row.attempts)||!Array.isArray(row.read)||!row.read.every(id=>chapters.some(s=>s.id===id)))throw Error()
   if(!confirm('Substituir a trilha, a leitura e as respostas deste navegador?'))return
   const entries=[['arduino-v8-trilha-1',row.data],['inside-read',row.read],[historyKey,row.attempts]]
   const before=entries.map(([k])=>storage.getItem(k))
   let n=0
   try{for(const [key,value] of entries){storage.setItem(key,JSON.stringify(value));n++}}
   catch(error){
    for(let x=n-1;x>=0;x--)before[x]===null?storage.removeItem(entries[x][0]):storage.setItem(entries[x][0],before[x])
    throw error
   }
   location.reload()
  }catch{$('importMsg').textContent='Não foi possível importar. Confira o formato, o limite de 256 kB e o espaço local.'}
 }
}
document.addEventListener('DOMContentLoaded',()=>{
 $('menu').onclick=()=> $('menu').setAttribute('aria-expanded',bar.classList.toggle('open'))
 bar.addEventListener('click',()=>{bar.classList.remove('open');$('menu').setAttribute('aria-expanded','false')})
})
