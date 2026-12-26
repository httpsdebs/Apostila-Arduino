'use strict'
const $=id=>document.getElementById(id)
const lab=$('lab'), book=$('book'), m=motor
let storage
try {storage=sessionStore} catch {}
const data=m.load(storage)
let page,i,lesson,v,playing,timer,visible,remaining,deadline,audio
const colors=['verde','amarelo','vermelho']
const palette=['#4aff92','#ffcd27','#ff544d']
const presets=[[255,0,0],[0,255,0],[0,0,255],[255,100,0],[0,255,255],[255,0,255],[255,255,255]]
// Pergunta, alternativas, resposta, explicação, ajuste, condição e dica.
const tasks=[
 ['Qual LED acende primeiro?',['Vermelho','Verde','Amarelo'],1,'O primeiro HIGH vai para verde em D10. Depois vêm D9 e D8.','Faça o amarelo durar 2 s e avance até D9.',([x,y])=>x===1&&y===2000,'Um segundo tem 1000 ms. Avance até o amarelo.'],
 ['O que D3 lê ao apertar a tecla?',['LOW','HIGH'],0,'INPUT_PULLUP mantém HIGH em repouso. O botão liga a entrada ao GND, produzindo LOW.','Toque Mi (330 Hz).',([x])=>x===2,'As notas sobem de D2 a D5. Mi é a terceira.'],
 ['Com leitura 500, o alarme toca?',['Sim','Não'],1,'A condição é luz < 500. A igualdade fica fora do alarme.','Encontre a maior leitura com alarme.',([x])=>x===499,'Recue uma unidade a partir do limite.'],
 ['Dobrar a leitura de 300 para 600 faz o LED…',['Clarear','Apagar'],0,'map aumenta a saída de 0 a 255 conforme A0 sobe até 1023. A divisão inteira descarta a fração.','Ajuste o PWM para 127.',([x])=>m.pwm(x)===127,'Experimente a metade do curso, perto de 512.'],
 ['Quais luzes formam magenta?',['Verde e azul','Vermelho e azul'],1,'Com o comum no GND, valores maiores acendem mais cada canal. Vermelho e azul somam magenta.','Produza ciano em intensidade máxima.',a=>m.rgb(a).join()==='0,255,255','Zere vermelho e maximize verde, azul e A0.'],
 ['Qual o maior resultado de random(1, 7)?',['6','7'],0,'O limite superior é exclusivo. O chip traduz os quatro bits do resultado em segmentos.','Escolha quantos segmentos ficaram ligados.',([x,n])=>x>0&&m.segments[x].length===n,'Conte as letras acesas, uma por barra.'],
 ['A 20 cm, qual é o alerta?',['Lento','Rápido','Silêncio'],1,'A faixa intermediária exige mais de 20 cm. Até 20 cm o sketch usa o menor intervalo.','Encontre a menor distância inteira sem som.',([x])=>x===51,'O silêncio exige mais de 50 cm.'],
 ['O que o botão D2 comanda?',['40°','90°','140°'],0,'Com LOW, o segundo write substitui a leitura do eixo pelo ângulo mínimo.','Solte D2 e ajuste o eixo para 90°.',a=>!a[1]&&m.angle(a)===90,'Use as setas perto do centro do joystick.']
]
const btn=(id,label,primary=false)=>`<button data-act="${id}" class="${primary?'primary':''}">${label}</button>`
const row=html=>`<div class="row">${html}</div>`
const done=()=>data.lessons.filter(l=>l.stage===3).length
const nextLesson=()=>data.lessons[data.current].stage!==3?data.current:data.lessons.findIndex(l=>l.stage!==3)
const progress=()=>`<p>${done()} de 8 estações concluídas</p><progress aria-label="Estações concluídas" value="${done()}" max="8"></progress>`
function save(){
 if(!m.save(storage,data)) $('warning').textContent='Armazenamento indisponível. Progresso temporário.'
}
const narrow=matchMedia('(max-width:850px)')
function roadmap(){
 const n=nextLesson()
 return `<small>TRILHA / KIT INICIANTE V8</small><h1>Mapa de bancada</h1>${progress()}
 ${row((n>=0?btn('open'+n,'Continuar · '+P[n].nome,true):'Trilha concluída!')+btn('review','Revisar erros ('+data.errors.length+')'))}
 <p>Escolha qualquer estação para praticar.</p><div class="pcb"><svg viewBox="0 0 100 100" preserveAspectRatio="none">
 <path d="${narrow.matches?'M25 15H75V38H25V62H75V85H25':'M12 28H87V72H12'}" fill="none" stroke="#85ccb2" stroke-width="5" vector-effect="non-scaling-stroke"/></svg>
 ${P.map((p,j)=>{
 const cols=narrow.matches?2:4
 const order=Math.floor(j/cols)%2?Math.floor(j/cols)*cols+cols-1-j%cols:j
 return `<button style="order:${order}" class="${j===n?'target':''}" data-act="open${j}"><b>0${j+1}</b>${p.nome}<em>${['Prever','Testar','Ajustar','✓ Concluída'][data.lessons[j].stage]}</em></button>`
 }).join('')}</div>`
}
function render(where){
 cleanup()
 cleanup=()=>{}
 document.body.dataset.view=where
 document.body.dataset.p=where==='lesson'?P[data.current].id:''
 document.body.classList.remove('quiet')
 clearTimeout(timer)
 timer=null; observer.disconnect()
 playing=visible=false
 remaining=null
 page=where
 book.hidden=where!=='book'
 lab.hidden=!book.hidden
 document.querySelectorAll('[data-go]').forEach(b=>b.toggleAttribute('aria-current',b.dataset.go===where))
 window.scrollTo(0,0)
 if(!book.hidden)return
 if(where==='practice')return practice()
 if(where==='lab')return laboratory()
 if(['home','index','ohm','kitView','code','finish'].includes(where))return studio(where)
 i=where==='lesson'?data.current:0
 lesson=where==='lesson'?data.lessons[i]:m.fresh(0)
 v=lesson.values
 const [q,options,,why,goal]=tasks[i]
 const stage=lesson.stage
 let content
 if(where==='map')content=roadmap()
 else if(where==='review')content=`<h1>Revisar erros</h1><p>${data.errors.length?'Refaça a estação para retirar o erro da lista.':'Nenhum erro pendente.'}</p>${data.errors.map(j=>row(btn('retry'+j,P[j].nome+' · '+tasks[j][0]))).join('')}${row(btn('map','Voltar ao mapa'))}`
 else {
 const intro=`<small>0${i+1} / 08 · ${['PREVER','TESTAR','AJUSTAR','CONCLUÍDA'][stage]}</small><h1>${P[i].nome}</h1>`+
 [ `<h2>${q}</h2>${row(options.map((o,j)=>btn('answer'+j,o)).join(''))}`,
 `<p>✓ ${why}</p><h2>Teste na bancada</h2><p>${['Ligue o circuito e observe a troca de pinos.','Experimente uma tecla.','Interrompa o feixe ou varie A0.','Mova o potenciômetro.','Troque a cor ou altere um canal.','Lance o dado virtual.','Aproxime o obstáculo.','Mova o joystick ou pressione D2.'][i]}</p>${btn('adjust','Ajustar →',true)}`,
 `<h2>${goal}</h2>${btn('check','Conferir ajuste',true)}`,
 `<h2>✓ Ajuste confirmado</h2><p>${why}</p>${row((nextLesson()>=0?btn('open'+nextLesson(),'Seguir · '+P[nextLesson()].nome,true):btn('map','Trilha concluída',true))+btn('retry'+i,'Refazer'))}`][stage]+
 `<p class="feedback" role="status" id="feedback"></p>${row(btn('physical','Montagem física ↗')+btn('map','Mapa'))}`
 content=guide(i)+`<div class="split"><div>${intro}</div>${where==='lesson'&&!stage?`<div class="scene">PISTA / ${P[i].tag}<pre style="white-space:pre-wrap">${esc([P[0].blocos[0].code,'pinMode(botoes[i], INPUT_PULLUP);','if (luz < limite) {','map(leitura, 0, 1023, 0, 255);','// {vermelho, verde, azul}\n{255, 0, 255}', 'mostrarNumero(random(1, 7));','if (cm > 50) ...\nelse if (cm > 20) ...\nelse ...','if (digitalRead(joyBotao) == LOW)\n  servoGarra.write(anguloMin);'][i])}</pre><p>${P[i].aprende.join(' · ')}</p></div>`:scene()}</div>`
 }
 lab.innerHTML=content+'<p id="warning" role="status"></p>'
 lab.querySelector('h1').tabIndex=-1
 if(where!=='home')lab.querySelector('h1').focus({preventScroll:true})
 if($('output')){paint();observer.observe($('panel'))}
 save()
}


function scene(){
 const range=(j,name,max=1023)=>`<label>${name} · <span id="val${j}">${v[j]}</span><input type="range" data-channel="${j}" max="${max}" value="${v[j]}"></label>`
 let controls=[
 row(btn('power','Ligar circuito',true)+btn('step','Avançar')+btn('reset','Reiniciar'))+(lesson.stage>=2?row(btn('yellow','Amarelo · alternar 1500 / 2000 ms')):''),
 row(['Dó','Ré','Mi','Fá'].map((n,j)=>btn('note'+j,`D${j+2} · ${n}`)).join('')+btn('mute','Soltar'))+'<label><input type="checkbox" id="sound"> Ouvir amostra da nota</label>',
 range(0,'Luz em A0')+btn('beam','Interromper / restaurar feixe')+'<p>Extremos virtuais de leitura. Calibre o LDR na montagem.</p>',
 range(0,'Potenciômetro A0')+'Brilho ilustrativo, proporcional ao PWM.',
 ['R · D9','G · D10','B · D11'].map((n,j)=>range(j,n,255)).join('')+range(3,'Brilho A0')+btn('preset','D2 · próxima cor')+'<p>Cátodo comum · edição direta da tabela só aqui.</p>',
 row(btn('roll','D6 · lançar dado',true))+'Sorteio final sem as 12 trocas preliminares.'+(lesson.stage===2?range(1,'Quantidade de barras',7):''),
 range(0,'Distância em cm',400)+'Entrada em cm já calculada. Barras indicam frequência dos bipes.',
 range(0,'Joystick X · A0')+btn('grip','D2 · pressionar / soltar')+'<p>Use as setas ou arraste. Abertura ilustrativa, conforme a montagem.</p>'
 ][i]
 return `<div class="scene" id="panel">● SIMULAÇÃO DIDÁTICA / ${P[i].nome}<div id="output" aria-live="polite"></div>${controls}</div>`
}
function lamp(x,y,c,power){
 return `<g transform="translate(${x} ${y})"><circle r="27" fill="#163932" stroke="#77928b" stroke-width="3"/><circle r="22" fill="${c}" opacity="${.13+.87*power}" style="filter:drop-shadow(0 0 ${16*power}px ${c})"/><path d="M-14 -4 Q-12 -14 -4 -14" stroke="white" stroke-width="5" stroke-linecap="round" fill="none" opacity=".65"/></g>`
}
function traffic(){
 const live=lesson.tried
 $('panel').querySelector('[data-act=power]').textContent=playing?'Pausar':live?'Continuar':'Ligar circuito'
 return `<svg viewBox="0 0 510 234" aria-label="Fluxo de sinais simplificado" role="img">
 <defs><pattern id="holes" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.3" fill="#91a49f"/></pattern></defs>
 <rect x="5" y="12" width="171" height="210" rx="14" fill="#102a29" stroke="#87bca7"/>
 <text x="20" y="39" fill="white">UNO R3</text>
 <path d="M5 63H50V116H5Z" fill="#acbdbb"/><rect x="19" y="143" width="66" height="36" fill="#020e0b" stroke="#677f78" stroke-dasharray="4 3" stroke-width="6"/>
 <rect x="245" y="6" width="260" height="222" rx="10" fill="#ebeee8"/>
 <rect x="254" y="14" width="240" height="206" fill="url(#holes)"/>
 <path d="M475 16V218" stroke="#3885bb" stroke-width="3"/>
 ${colors.map((name,j)=>{
 const y=52+j*65,c=palette[j],on=live&&v[0]===j
 return `<g transform="translate(0 ${y})"><text x="112" y="5" fill="${on?c:'white'}">D${10-j}</text>
 <path d="M155 0H190L206 -14H235L251 0H401" fill="none" stroke="${on?c:'#78978e'}" stroke-width="${on?8:5}" stroke-linejoin="round"/>
 <circle cx="155" r="6" fill="${on?c:'#aaa'}"/><path d="M414 0H470" stroke="#354c49" stroke-width="5"/>
 <rect x="296" y="-10" width="55" height="20" rx="6" fill="#ddb988" stroke="#996c43"/>
 ${['orange','black','brown','gold'].map((k,l)=>`<rect x="${304+l*12}" y="-10" width="5" height="20" fill="${k}"/>`).join('')}
 ${lamp(410,0,c,+on)}</g>`
 }).join('')}</svg>`+colors.map((name,j)=>`<div class="line ${live&&j===v[0]?'on':''}">${live&&j===v[0]?'▶':'·'} D${10-j} digitalWrite(${name}, HIGH); delay(${m.duration([j,v[1]])});</div>`).join('')+`<div>${live?colors[v[0]]+' · '+m.duration(v)/1000+' s'+(playing?'':' · pausa'):'Desligado'} · fluxo simplificado</div>`
}
function paint(){
 if(!i){$('output').innerHTML=traffic();return}
 const [x,y]=v
 let art='',msg=''
 if(i===1){
 const hz=m.notes[x]
 msg=hz?`D${x+2} LOW → tone(D8, ${hz}) · ${hz} Hz`:'Entradas HIGH → noTone(D8)'
 art=`<polyline fill="none" stroke="#7affe1" stroke-width="4" points="${Array.from({length:401},(_,k)=>`${k},${80+(hz?42*Math.sign(Math.sin(k*hz/3000)):0)}`).join(' ')}"/>`
 }else if(i===2){
 const on=m.alarm(x)
 art=`<path d="M10 80H${on?115:260}" stroke="#ff7166" stroke-width="7"/><circle cx="260" cy="80" r="20" fill="#d3af74"/>`+lamp(350,80,'red',+on)
 msg=`A0 = ${x} → D9 ${on?'HIGH · D8 alarme 1000 Hz':'LOW · silêncio'}`
 }else if(i===3||i===4){
 const rgb=i===4?m.rgb(v):[255,80,55]
 art=`<g transform="scale(2)">${lamp(100,40,'rgb('+rgb.join()+')',i===3?m.pwm(x)/255:1)}</g>`
 if(i===3){
  const duty=m.pwm(x)/255
  art=`<g transform="translate(-80 0)">${art}</g><path fill="none" stroke="#7affe1" stroke-width="3" d="${[0,1,2].map(k=>'M'+(210+58*k)+' 108 '+(duty?'V50h'+58*duty:'')+(duty<1?'V108h'+58*(1-duty):'')).join(' ')}"/>`
 }
 msg=i===3?`A0 ${x} → analogWrite(D9, ${m.pwm(x)}) · nível alto em ${(100*m.pwm(x)/255).toFixed(1)}% do ciclo`:`PWM RGB (${rgb.join(', ')})`
 }else if(i===5){
 const lit=x?m.segments[x]:''
 art=['M170 12h60','M237 19v54','M237 87v54','M170 148h60','M163 87v54','M163 19v54','M170 80h60'].map((d,j)=>`<path d="${d}" stroke="${lit.includes('abcdefg'[j])?'#ff664f':'#172c28'}" stroke-width="10" stroke-linecap="round"/>`).join('')
 msg=!x?"Pressione D6 para lançar.":`${x} → DCBA ${x.toString(2).padStart(4,'0')} → ${lit.split('').join(' · ')}`
 }else if(i===6){
 const z=m.zone(x)
 art=palette.map((c,j)=>lamp(110+j*90,58,c,+(z===j))).join('')+Array.from({length:[0,4,12][z]},(_,k)=>`<rect x="${60+k*24}" y="115" width="13" height="25" fill="white"/>`).join('')
 msg=`${x} cm → ${colors[z]} D${5+z} · ${['silêncio','lento 1000 Hz / 100 ms','rápido 1000 Hz / 60 ms'][z]}`
 }else{
 const a=m.angle(v)
 art=[1,-1].map(s=>`<path d="M200 20l${s*42} 65v36l${-s*18} 14" transform="rotate(${s*(a-90)*.3} 200 20)" stroke="#ceddd6" stroke-width="14" fill="none"/>`).join('')+'<circle cx="200" cy="20" r="18" fill="#ffca30"/>'
 msg=`X ${x} · D2 ${y?'LOW':'HIGH'} → servo D9 ${a}°`
 }
 $('output').innerHTML=`<svg viewBox="0 0 400 160" aria-hidden="true">${art}</svg><div class="read">${msg}</div>`
 lab.querySelectorAll('input[type=range]').forEach(el=>{
 const k=el.dataset.channel
 el.value=v[k]??0
 $('val'+k).textContent=el.value
 })
}


function schedule(reset=false){
 if(timer)remaining=Math.max(0,deadline-performance.now())
 clearTimeout(timer)
 timer=null
 if(reset)remaining=null
 if(!playing||!visible||document.hidden)return
 remaining??=m.duration(v)
 deadline=performance.now()+remaining
 timer=setTimeout(()=>{
 v[0]=m.next(v[0])
 paint()
 save()
 schedule(true)
 },remaining)
}
const observer=new IntersectionObserver(entries=>{
 visible=entries.at(-1).isIntersecting
 schedule()
})
document.addEventListener('visibilitychange',()=>schedule())
function mistake(message){
 if(!data.errors.includes(i))data.errors.push(i)
 $('feedback').textContent=message+' Tente novamente.'
 save()
}
lab.addEventListener('input',e=>{
 if(e.target.type!=='range'||!e.target.hasAttribute('data-channel'))return
 v[e.target.dataset.channel]=+e.target.value
 lesson.tried=true
 paint()
 save()
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act],[data-go]')
 if(!b)return
 const a=b.dataset.act||b.dataset.go
 const j=Number(a.slice(-1))

 if(['map','review','book','home'].includes(a))return navigate(a)
 if(a==='physical'){
 const target=P[i].id
 navigate(target)
 return
 }
 if(a.startsWith('open')||a.startsWith('retry')){
 data.active=true; data.current=j
 if(a.startsWith('retry'))data.lessons[j]=m.fresh(j)
 return navigate('guia-'+P[j].id)
 }
 const [,options,correct,why,,test,hint]=tasks[i]
 if(a.startsWith('answer')){
 if(j!==correct)return mistake(options[j]+' não corresponde ao sketch. '+why)
 lesson.stage=1
 }else if(a==='adjust'){
 if(!lesson.tried)return mistake('A entrada ainda não mudou. Experimente o controle indicado.')
 lesson.stage=2
 }else if(a==='check'){
 if(!test(v))return mistake($('output').lastElementChild.textContent+'. '+hint)
 data.active=false; lesson.stage=3
 data.errors=data.errors.filter(k=>k!==i)
 }else{
 const wasLive=lesson.tried
 if(a!=='yellow')lesson.tried=true
 if(a==='power'){playing=!playing;schedule()}
 if(a==='step'){playing=false;v[0]=wasLive?m.next(v[0]):0;schedule(true)}
 if(a==='reset'){playing=false;lesson.tried=false;v[0]=0;v[1]=1500;schedule(true)}
 if(a==='yellow'){v[1]=3500-v[1];if(v[0]===1)schedule(true)}
 if(a.startsWith('note')){
 v[0]=j
 if($('sound').checked&&window.AudioContext){
 audio??=new AudioContext()
 const osc=audio.createOscillator(),gain=audio.createGain()
 gain.gain.value=.07
 osc.frequency.value=m.notes[j]
 osc.connect(gain).connect(audio.destination)
 osc.start()
 osc.stop(audio.currentTime+.35)
 }
 }
 if(a==='mute'){v[0]=-1;lesson.tried=false}
 if(a==='beam')v[0]=m.alarm(v[0])?1023:0
 if(a==='preset'){v[4]=(v[4]+1)%7;v.splice(0,3,...presets[v[4]])}
 if(a==='roll'){v[0]=m.roll();v[1]=0}
 if(a==='grip')v[1]=1-v[1]
 paint()
 save()
 return
 }
 render('lesson')
})
narrow.addEventListener('change',()=>{if(page==='map')render(page)})
// Projeção ortográfica em milímetros. Modelo de estudo, sem rotas de fabricação.
function inspectBoard(canvas, pick, finished=false){
 const ctx=canvas.getContext('2d')
 if(!ctx){canvas.hidden=true;return ()=>{}}
 const parts=[], faces=[], hits=[]
 let id=-1, yaw=-.41, pitch=.7, spread=0, zoom=1, active=-1, frame=0
 const silver='#c4d2d4', black='#293136', gold='#d99c58', pcb='#00808a'
 function solid(points,z,h,color){
  const ring=t=>points.map(([x,y])=>[x-34,y-26,t])
  const a=ring(z),b=ring(z+h)
  const base=[z,points.reduce((sum,p)=>sum+p[0],0)/points.length-34,points.reduce((sum,p)=>sum+p[1],0)/points.length-26]
  faces.push([b,color,id,base])
  a.forEach((p,k)=>{const j=(k+1)%a.length;faces.push([[p,a[j],b[j],b[k]],color,id,base])})
 }
 function box(x,y,w,d,z,h,c){
  const r=Math.min(.45,w/4,d/4)
  solid([[x+r,y],[x+w-r,y],[x+w,y+r],[x+w,y+d-r],[x+w-r,y+d],[x+r,y+d],[x,y+d-r],[x,y+r]],z,h,c)
 }
 function cyl(x,y,r,z,h,c,n=16){
  solid(Array.from({length:n},(_,k)=>[x+r*Math.cos(k*6.283/n),y+r*Math.sin(k*6.283/n)]),z,h,c)
 }
 function group(x,y,z){id=parts.push([x-34,y-26,z])-1}
 solid([[0,0],[65,0],[65,3],[68.6,6],[68.6,39],[65,42],[65,53.4],[0,53.4]],-1.6,1.6,pcb)
 for(const [x,y] of [[14,2.6],[15.2,50.8],[66,7.6],[66,35.6]]){
  cyl(x,y,2,0,.04,silver);cyl(x,y,1.55,.05,.06,'#071113')
 }
 for(let k=0;k<14;k++){
  box(24+k*2.54,6,.21,21,0,.05,'#27a5a6')
  cyl(24+k*2.54,15+k%5,.4,.08,.07,gold,8)
 }
 group(43,34,5)
 box(25,29,36,10,0,2,black);box(25.3,30,35.4,8,2,3,'#354044')
 for(let k=0;k<14;k++)for(let y of [29,38])box(26+k*2.54,y,1,.9,1,3.4,silver)
 cyl(27,32,.65,5,.12,black)
 group(4,15,11)
 box(-6,9,16,12,0,11,silver);box(-6.2,10,1,10,1,9,black);box(-6.4,12,1,6,3,5,'#dae3df')
 group(10,31,2)
 box(7,29,5,6,0,2,black);for(let k=0;k<3;k++)box(12,29+k*2.2,2,1,0,1,silver)
 group(18,40,7)
 for(let x of [15,21]){cyl(x,40,2.55,0,6,black);cyl(x,40,2.5,6,.6,silver);box(x-2,39.8,4,.3,6.6,.1,black)}
 group(37,12,1)
 for(let x of [31,34,37,40]){box(x,11,1.7,3,0,.9,silver);box(x,11.5,1.8,2,.85,.2,black)}
 group(17,21,2)
 box(14,19,7,4,0,1,black);box(14.3,19.3,6.4,3.4,1,1,silver)
 group(5,4,4)
 box(2,1,6,6,0,2,silver);cyl(5,4,1.85,2,2,'#e75538')
 function header(x,y,n){
  box(x,y,n*2.54,2.54,0,8,black)
  for(let k=0;k<n;k++){box(x+.5+k*2.54,y+.5,1.54,1.54,8,.1,'#101516');box(x+.6+k*2.54,y+.6,.28,1.3,8.1,.1,gold)}
 }
 group(50,2,8);header(17,1,10);header(44,1,8)
 group(56,51,8);header(49,49.6,6)
 group(6,45,10);box(-2,41,14,9,0,5,black);box(-2,41,10,9,5,5,black);header(26,49.6,8)
 group(23,11,2)
 for(let [x,y] of [[23,11],[23,14],[23,17],[61,14]])box(x,y,2.5,1.3,0,1.4,silver)
 id=-1
 box(12,11,7,7,0,1.6,black)
 for(let k=0;k<8;k++){
  for(let y of [10,18])box(12.2+k*.84,y,.48,1,.05,.5,silver)
  for(let x of [11,19])box(x,11.2+k*.84,1,.48,.05,.5,silver)
 }
 for(let k=0;k<14;k++){
  box(26+k*2.54,39,.2,5+k%4,0,.04,'#299b9c')
  cyl(26+k*2.54,44+k%4,.36,.06,.05,gold,8)
 }
 for(let x of [21,62])for(let k=0;k<3;k++)for(let j=0;j<2;j++)box(x+j*2.54,23+k*2.54,.7,.7,0,6,gold)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let start=performance.now(), auto=true, pointer, offset=0
 function draw(t){
  frame=0
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h||canvas.getBoundingClientRect().bottom<0||canvas.getBoundingClientRect().top>innerHeight)return
  const ratio=Math.min(devicePixelRatio,[navigator.hardwareConcurrency<=4?1:1.6,1,1.5,2][+document.body.dataset.quality||0])
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=w*ratio;canvas.height=h*ratio}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h)
  const u=reduce.matches||document.body.classList.contains('still')?1:Math.max(0,Math.min(1,(t-start)/1900))
  const phase=Math.max(0,Math.min(1,scrollY/innerHeight))
  const f=finished?1-u:auto&&!reduce.matches&&!document.body.classList.contains('still')?phase*phase*(3-2*phase):spread
  if(auto&&!finished&&$('lift'))$('lift').value=Math.round(f*100)
  const a=yaw+offset+.16*f,b=pitch+.14*(1-u)+f*.17
  const s=Math.min(w/98,h/88)*zoom*(.91+.09*u)
  function project([x,y,z],i){
   z+=i<0?0:f*(i===6?26:9+4*(i%3))
   const X=x*Math.cos(a)-y*Math.sin(a),Y=y*Math.cos(a)+x*Math.sin(a)
   return [w/2+s*X,h*.56+s*(Y*Math.cos(b)-z*Math.sin(b)),Y*Math.sin(b)+z*Math.cos(b)]
  }
  const path=p=>{ctx.beginPath();p.forEach(([x,y])=>ctx.lineTo(x,y))}
  ctx.save();ctx.translate(0,9);ctx.shadowBlur=25;ctx.shadowColor='#000';ctx.fillStyle='#020707';path(faces[0][0].map(p=>project(p,-1)));ctx.fill();ctx.restore()
  const list=[]
  for(const [pts,c,i,base] of faces){
   const p=pts.map(v=>project(v,i)),[A,B,C]=p
   const normal=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1])
   if(normal<0)continue
   const top=pts[0][2]===pts.at(-1)[2]
   list.push([(i===1?500:i===6&&f>.65?600:0)+base[0]*100+project([base[1],base[2],0],i)[2]+(top?.1:0),p,c,i,top])
  }
  // A placa e as bases longas são desenhadas antes dos detalhes.
  list.sort((a,b)=>Number(a[3]>=0)-Number(b[3]>=0)||a[0]-b[0])
  for(const [,p,c,i,top] of list){
   path(p);ctx.closePath();ctx.fillStyle=c
   if(c===silver&&top){
    const g=ctx.createLinearGradient(p[0][0],p[0][1],p[3][0]+s,p[3][1]+s)
    g.addColorStop(0,'#78969e');g.addColorStop(.45,'#f6fffe');g.addColorStop(1,'#859497');ctx.fillStyle=g
   }
   ctx.fill()
   ctx.fillStyle=top?'#ffffff0c':'#00121966';ctx.fill()
   ctx.strokeStyle=i===active?'#7cffb2':top?'#ffffff36':'#00161725';ctx.lineWidth=i===active?1:.45;ctx.stroke()
  }
  function print(x,y,z,i,label,size){
   const [X,Y]=project([x-34,y-26,z],i)
   ctx.save();ctx.translate(X,Y);ctx.scale(1,Math.cos(b));ctx.rotate(a);ctx.fillStyle='#ecfffa';ctx.font='bold '+s*size+'px monospace';ctx.fillText(label,0,0);ctx.restore()
  }
  print(31,35,5,0,'ATmega328P',2);print(33,24,.2,-1,'UNO',6)
  print(45,7,.1,-1,'7 6 5 4 3 2 1 0',2);print(49,48,.1,-1,'A0 A1 A2 A3 A4 A5',1.45)
  ctx.fillStyle='rgba(1,9,12,'+(.7*(1-u))+')';ctx.fillRect(0,0,w,h)
  if(u<1){path([[7,44],[17,44],[24,37],[24,23],[30,17],[30,11],[23,11]].map(([x,y])=>project([x-34,y-26,1],-1)));ctx.setLineDash([s*9,s*80]);ctx.lineDashOffset=-u*s*60;ctx.strokeStyle='#7cffb2';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([])}
  ;[[62,14],[24,11],[24,14],[24,17]].forEach(([x,y],j)=>{
   if(finished&&j>Math.floor(done()*3/8)||u<.24+j*.18||(!finished&&u===1&&j>1))return
   const [X,Y]=project([x-34,y-26,2],10)
   ctx.shadowBlur=14;ctx.shadowColor=ctx.fillStyle=j?'#ffb841':'#7cffb2';ctx.beginPath();ctx.arc(X,Y,s*.87,0,7);ctx.fill();ctx.shadowBlur=0
  })
  hits.length=0
  parts.forEach((p,i)=>{
   const [x,y]=project(p,i);hits.push([x,y])
   if(active!==i)return
   const end=x>w/2?16:w-16
   path([[x,y],[end,h*.09],[end,h*.04]]);ctx.strokeStyle='#7cffb2';ctx.stroke()
   ctx.fillStyle='#7cffb2';ctx.font='bold 14px monospace';ctx.textAlign=end===16?'left':'right';ctx.fillText(nodes[i][0],end,h*.035)
  })
  if(u<1)request()
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw)}
 const ro=new ResizeObserver(request);ro.observe(canvas)
 const watcher=new IntersectionObserver(entries=>{if(entries[0].isIntersecting)request()});watcher.observe(canvas)
 window.addEventListener('scroll',request)
 canvas.onpointerdown=e=>{pointer=[e.clientX,yaw,e.clientY,pitch];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(pointer){
   yaw=pointer[1]+(e.clientX-pointer[0])*.012
   pitch=Math.max(0,Math.min(1.25,pointer[3]+(e.clientY-pointer[2])*.009))
   if($('tilt'))$('tilt').value=Math.round(pitch*100)
  }
  else if(!reduce.matches)offset=(e.offsetX/canvas.clientWidth-.5)*.09
  request()
 }
 canvas.onpointercancel=()=>pointer=null
 canvas.onpointerup=e=>{
  if(pointer&&Math.hypot(e.clientX-pointer[0],e.clientY-pointer[2])<5){
   const d=hits.map(([x,y])=>Math.hypot(x-e.offsetX,y-e.offsetY))
   pick(d.indexOf(Math.min(...d)))
  }
  pointer=null
 }
 canvas.adjust=(key,value)=>{
  if(key==='select')active=value
  if(key==='turn')yaw+=value
  if(key==='tilt'){auto=false;pitch=value;offset=0}
  if(key==='zoom')zoom=value
  if(key==='spread'){auto=false;spread=value}
  if(key==='reset'){auto=false;spread=0;zoom=1;yaw=-.41;pitch=.7;offset=0;active=-1}
  request()
 }
 request()
 return ()=>{watcher.disconnect();ro.disconnect();window.removeEventListener('scroll',request);cancelAnimationFrame(frame)}
}

const nodes=[
 ['ATmega328P','Executa o programa em ciclos. Seus 32 KB de flash incluem o bootloader. No Blink, alterna a saída D13 que comanda o LED L.'],
 ['USB tipo B','Leva energia e dados. O conversor USB–serial encaminha o sketch ao microcontrolador. Um cabo só de carga não transmite o programa.'],
 ['Regulador','Reduz a tensão da entrada externa para a linha de 5 V. Com fonte externa recomendada de 7 a 12 V, a diferença vira calor.'],
 ['Capacitores','Armazenam carga e ajudam a estabilizar a alimentação durante mudanças de corrente. Os eletrolíticos têm polaridade.'],
 ['Resistores','Limitam corrente e definem níveis de sinal. Use um resistor em série com cada LED externo, como no semáforo.'],
 ['Relógio','O cristal atende à interface USB. O ATmega328P do Uno R3 usa um ressonador cerâmico de 16 MHz para marcar o tempo das instruções.'],
 ['RESET','Leva RESET a nível baixo. Ao soltar, o programa recomeça e setup roda novamente. O sketch continua na memória flash.'],
 ['Digitais','D0 a D13 leem ou escrevem níveis lógicos. D3, D5, D6, D9, D10 e D11 também oferecem PWM. Use D9 no dimmer.'],
 ['Analógicas','A0 a A5 ligam sensores ao conversor de 10 bits. Com referência padrão de 5 V, metade da tensão produz uma leitura próxima de 512.'],
 ['Alimentação','O conector externo, VIN, 5 V, 3,3 V e GND têm papéis diferentes. Para o primeiro teste, use USB e compartilhe GND com o circuito.'],
 ['Indicadores','ON indica alimentação. L acompanha D13. TX e RX sinalizam atividade da interface USB–serial. Observe ao transferir Blink.']
]
let cleanup=()=>{}, read=new Set()
try{read=new Set(JSON.parse(storage.getItem('inside-read')||'[]'))}catch{}
const art={semaforo:'led_g',piano:'button',missao:'ldr',dimmer:'pot',pixel:'rgb',dado:'display',re:'ultrasonic',garra:'servo'}
const chapters=[...book.querySelectorAll('section[id]')].filter(s=>s.querySelector('h2'))
const action=(key,label)=>`<button data-inside="${key}">${label}</button>`
const bar=$('bar')
bar.firstElementChild.textContent='∞   Arduino do Zero'
bar.insertAdjacentHTML('beforeend','<a href="index.html">Início</a>'+action('index','Índice')+action('code','Simular')+action('finish','Progresso')+action('mode','Apresentar')+action('practice','Exercícios')+action('kitView','Componentes')+action('lab','Laboratório'))
chapters.forEach((s,k)=>{
 s.insertAdjacentHTML('beforeend',`<div class="studyNav">${k?'<a href="#'+chapters[k-1].id+'">← Anterior</a>':''}${action('read'+k,read.has(s.id)?'Concluído ✓':'Concluir capítulo')}${chapters[k+1]?'<a href="#'+chapters[k+1].id+'">Próximo →</a>':action('finish','Resumo')}${action('quiet','Alternar leitura')}</div>`)
 const j=P.findIndex(p=>p.id===s.id)
 if(j>=0){
  s.querySelector('.lead').insertAdjacentHTML('afterend',btn('open'+j,'Simular '+P[j].nome,true))
  s.querySelector('.pecas').previousElementSibling.id='pecas-'+s.id
  s.querySelector('.assembly').id='montar-'+s.id
  ;[...s.querySelectorAll('h3')].find(h=>h.textContent.startsWith('Código')).id='programar-'+s.id
  s.querySelector('.desafio').id='desafio-'+s.id
  s.querySelector('.desafio').insertAdjacentHTML('beforeend',btn('open'+j,'Voltar à prática e conferir ajuste'))
  s.setAttribute('data-p',P[j].id)
  const head=s.querySelector('.ph')
  head?.insertAdjacentHTML?.('beforeend',`<img src="img/${art[P[j].id]}.webp" alt="" width="640" height="640" loading="lazy">`)
 }
})
function guide(j){
 const p=P[j],stage=data.lessons[j].stage
 const targets=[p.id,'pecas-'+p.id,'montar-'+p.id,'programar-'+p.id,'guia-'+p.id,'desafio-'+p.id,'guia-'+p.id]
 return `<nav class="guide" aria-label="Etapas de ${p.nome}">${['Entender','Materiais','Montar','Programar','Simular','Desafio','Concluir'].map((name,k)=>`<a href="#${targets[k]}">0${k+1} · ${name}</a>`).join('')}</nav>
 <label class="checkpoint">Prática · ${['Prever','Testar','Ajustar','Concluída'][stage]} <progress value="${stage}" max="3"></progress></label>`
}
const jump=(id,label)=>`<button data-section="${id}">${label}</button>`
function indexList(q=''){
 const norm=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 $('results').innerHTML=chapters.filter(s=>norm(s.textContent).includes(norm(q))).map(s=>jump(s.id,(s.querySelector('.notes input')?.checked?'★ ':'')+(read.has(s.id)?'✓ ':'')+s.querySelector('h2').textContent)).join('')||'Nenhum capítulo encontrado.'
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-inside],[data-section]')
 if(!b)return
 if(b.dataset.section){
  navigate(b.dataset.section)
  return
 }
 const a=b.dataset.inside
 if(a==='mode'){
  location.href=location.pathname+(sessionMode==="aula"?"":"?modo=aula")+(page==="lesson"?location.hash:"#guia-semaforo")
  return
 }
 if(a==='quiet'){document.body.classList.toggle('quiet');return}
 if(a.startsWith('read')){
  const id=chapters[+a.slice(4)].id
  if(read.has(id))read.delete(id);else read.add(id)
  b.textContent=read.has(id)?'Concluído ✓':'Concluir capítulo'
  try{storage.setItem('inside-read',JSON.stringify([...read]))}catch{b.textContent+=' · só nesta sessão'}
  return
 }
 navigate(a)
})
function rangeControl(id,label,min,max,value,step=1){
 return `<label>${label}<input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`
}
function studio(where){
 const title=(num,t)=>`<header class="band" data-n="${num}"><h1 tabindex="-1">${t}</h1></header>`
 const nav=`<div class="studyNav">${action('home','Projetos')}${action('ohm','Eletricidade')}${action('kitView','Peças')}${action('code','Código')}${btn('map','Trilha')}${action('finish','Progresso')}</div>`
 if(where==='home'){
  const cards=P.map((p,k)=>`<button class="pcard" data-act="open${k}" data-p="${p.id}"><small>0${k+1} · ${p.tag}</small><b>${p.nome}</b><img src="img/${art[p.id]}.webp" alt="" width="640" height="640" loading="lazy"><span>${data.lessons[k].stage===3?'✓ Concluído':p.tempo}</span></button>`).join('')
  const tool=(key,label,img)=>`<button class="tool" data-inside="${key}"><img src="img/${img}.webp" alt="" width="640" height="640" loading="lazy">${label}</button>`
  lab.innerHTML=`<header class="band"><h1 tabindex="-1">Escolha seu projeto</h1><p>Comece pelo Semáforo ou continue de onde parou.</p>${btn('open0','Começar pelo Semáforo',true)} ${jump('como-usar','Ler desde o início')}</header>
  <div class="pgrid">${cards}</div>
  <h2>Ferramentas</h2>${action('lab','Bancada de fios')}<div class="tools">${tool('ohm','Lei de Ohm','resistor')}${tool('kitView','Peças do kit','breadboard')}${tool('code','Código ao vivo','board')}${tool('finish','Meu progresso','led_y')}</div>
  <details class="explorer" id="explorer"><summary>Explorar a placa peça por peça</summary><div class="work"><div>
  <p>Selecione uma peça ou arraste a placa. Modelo didático, sem escala de montagem.</p>
  <select id="node" aria-label="Componente">${nodes.map(([n])=>'<option>'+n+'</option>').join('')}</select>
  <p id="explain" aria-live="polite"></p>
  ${rangeControl('lift','Separação',0,100,0)}${rangeControl('scale','Ampliação',70,170,100)}

  ${rangeControl('tilt','Inclinação (centésimos de radiano)',0,125,70)}
  <button id="topB">Vista superior</button> <button id="leftB">Girar −</button> <button id="rightB">Girar +</button> <button id="assemble">Remontar</button></div>
  <div class="boardbox"><canvas id="pcb" aria-label="Modelo do Uno R3. Explore pelas opções ao lado.">Arduino Uno R3</canvas></div></div></details>`
  const c=$('pcb')
  let stop=null
  const adjust=(...args)=>c.adjust?.(...args)
  function select(k){$('node').selectedIndex=k;$('explain').textContent=nodes[k][1];adjust('select',k)}
  $('explorer').ontoggle=()=>{if($('explorer').open&&!stop)stop=inspectBoard(c,select)}
  $('explain').textContent=nodes[0][1]
  $('node').onchange=e=>select(e.target.selectedIndex)
  $('lift').oninput=e=>adjust('spread',e.target.value/100)
  $('scale').oninput=e=>adjust('zoom',e.target.value/100)
  $('tilt').oninput=e=>adjust('tilt',e.target.value/100)
  $('topB').onclick=()=>{$('assemble').click();adjust('tilt',0);adjust('turn',.41);$('tilt').value=0}
  $('leftB').onclick=()=>adjust('turn',-.35)
  $('rightB').onclick=()=>adjust('turn',.35)
  $('assemble').onclick=()=>{adjust('reset');$('tilt').value=70;$('lift').value=0;$('scale').value=100}
  cleanup=()=>stop?.()
  return
 }
 if(where==='index'){
  lab.innerHTML=title(1,'Índice')+'<input type="search" id="findBook" placeholder="Buscar no texto da apostila" aria-label="Buscar conteúdo"><div id="results" class="studyNav"></div>'+nav
  indexList();$('findBook').oninput=e=>indexList(e.target.value)
 }else if(where==='ohm'){
  lab.innerHTML=title(3,'Por onde passa a corrente?')+`<div class="work"><div>
  ${action('lab','Montar circuito')} <label><input type="checkbox" id="openCircuit"> Abrir a chave</label>
  <select aria-label="Circuito" id="network"><option>Em série</option><option>Em paralelo</option></select>
  ${rangeControl('volts','Tensão da fonte (V)',-5,5,5,.5)}${rangeControl('ra','R1 (Ω)',100,1000,300,10)}${rangeControl('rb','R2 (Ω)',100,1000,300,10)}
  <p>Em série, a mesma corrente atravessa os dois resistores. Em paralelo, cada ramo recebe a tensão inteira. Inverta a polaridade para ver a corrente convencional mudar de sentido.</p></div>
  <div class="instrument"><div id="flow"></div><output id="meter"></output></div></div><p>Modelo ideal de uma fonte independente. Os traços representam o sentido da corrente convencional, sem reproduzir a velocidade dos elétrons. Nos fios metálicos, os elétrons se deslocam no sentido oposto. Não use a saída do Uno como fonte deste ensaio.</p>`+nav
  function measure(){
   const u=+$('volts').value,a=+$('ra').value,b=+$('rb').value,par=$('network').selectedIndex
   const open=$('openCircuit').checked,r=par?a*b/(a+b):a+b,I=open?0:u/r
   if(![u,a,b,r,I].every(Number.isFinite)||a<=0||b<=0){
    $('flow').textContent=''
    $('meter').textContent='Use resistências positivas e tensão válida.'
    return
   }
   const resistor=(x,y,n)=>`<g transform="translate(${x} ${y})"><path d="M-30 0h6l6 -9 9 18 9 -18 9 18 9 -18 6 9h6" stroke="#ffc789" fill="none"/><text y="-18" fill="white" text-anchor="middle">${n} Ω</text></g>`
   $('flow').innerHTML=`<svg viewBox="0 0 320 180" role="img" aria-label="Dois resistores ${par?'em paralelo':'em série'}"><path d="M32 85${open?"L19 64M32 56":""}V42H${par?'140M200 42H285V150H32V112 M94 42V99H140M200 99H248V42':'80M140 42H192M252 42H285V150H32V112'}" stroke="#7cffb2" fill="none" stroke-width="3" class="${I?'flow':''}" style="animation-direction:${u<0?'reverse':'normal'};animation-duration:${1/(.4+Math.abs(I)*150)}s"/><path stroke="white" d="M14 85h36 M22 112h20"/><text fill="white" x="48" y="103">${u} V</text>${resistor(par?170:110,42,a)}${resistor(par?170:222,par?99:42,b)}</svg>`
   $('meter').innerHTML=`${open?"Chave aberta · corrente nula<br>":""}R dos resistores = ${r.toFixed(2)} Ω<br>I = V / R = ${(I*1000).toFixed(2)} mA<br>P = V × I = ${(u*I*1000).toFixed(2)} mW<br>${par?'I₁ / I₂ = '+(1000*I*r/a).toFixed(2)+' / '+(1000*I*r/b).toFixed(2)+' mA':'V₁ / V₂ = '+(I*a).toFixed(2)+' / '+(I*b).toFixed(2)+' V'}`
  }
  lab.querySelector('.work').oninput=measure;measure()
 }else if(where==='kitView')catalog(title(4,'Na bancada'),nav)
 else if(where==='code')editor(title(5,'Do código ao circuito'),nav)
 else{
  lab.innerHTML=title(7,'Seu percurso')+`<div class="work"><div>${progress()}<p>${read.size} de ${chapters.length} capítulos concluídos</p>${chapters.map(s=>jump(s.id,(read.has(s.id)?'✓ ':'○ ')+s.querySelector('h2').textContent)).join('')}<h2>Projetos</h2>${P.map((p,j)=>btn('open'+j,(data.lessons[j].stage===3?'✓ ':'○ ')+p.nome)).join('')}</div><canvas id="pcb" aria-label="Placa remontada"></canvas></div>
  <h2>Desafio final</h2><p>Transforme o sensor de ré em um indicador de distância com três LEDs. Desenhe uma tabela de distâncias e cores. Como evitar que o sinal oscile perto de um limite? Experimente dois limites diferentes para entrar e sair de uma zona.</p>`+nav
  if(typeof report==='function')report()
  cleanup=inspectBoard($('pcb'),()=>{},true)
 }
 lab.querySelector('h1').focus({preventScroll:true})
}

function catalog(head,nav){
 const entries=[
 ['LED','A corrente passa do ânodo ao cátodo. No Uno, ligue D10 a um resistor de 300 Ω em série com o LED e retorne ao GND.',figLed,0],
 ['Resistor','Os dois primeiros anéis dão os dígitos. O terceiro multiplica. O dourado marca ±5%.',null,0],
 ['Protoboard','Cinco furos de uma mesma coluna, no mesmo lado da canaleta, compartilham contato. Confira possíveis interrupções nos trilhos de alimentação.',figProto,0],
 ['Jumpers','As pontas macho entram nos soquetes. Siga uma conexão do pino ao resistor e confira o retorno ao GND.',null,0],
 ['Push button','Com INPUT_PULLUP, a entrada livre lê HIGH. Fechar o botão para GND produz LOW.',null,1],
 ['Potenciômetro','Os terminais externos recebem 5 V e GND. O cursor central divide a tensão e alimenta A0.',null,3],
 ['Buzzer','Um transdutor passivo transforma pulsos em som. Compare as notas das quatro teclas.',null,1],
 ['LDR','A resistência muda com a luz. Um divisor de tensão permite ler a variação em A0.',null,2],
 ['Mini laser','O feixe ilumina o LDR. Interrompa o feixe virtual para disparar o alarme. Nunca direcione um laser para os olhos.',null,2],
 ['LED RGB','Três canais com resistores independentes misturam cores por PWM.',null,4],
 ['4511','O decodificador transforma quatro bits em sinais para o display.',figIC,5],
 ['Display','Cada segmento é um LED. Conte as barras de cada número.',figDisplay,5],
 ['Ultrassom','O tempo de ida e volta do eco permite estimar a distância.',null,6],
 ['Joystick e servo','O eixo do joystick define a posição alvo do servo. A alimentação precisa suportar a corrente sob carga.',null,7]
 ]
 lab.innerHTML=head+'<select id="catalog" aria-label="Peça">'+entries.map(([n])=>'<option>'+n+'</option>').join('')+'</select><div class="work"><div id="partArt" class="fig"></div><div id="partText"></div></div>'+nav
 function change(){
  const k=$('catalog').selectedIndex,[n,desc,art,j]=entries[k],p=P[j]
  $('partArt').innerHTML=art?art():p.bb?bb(p.bb):wiring(p.fio)
  $('partText').innerHTML=`<h2>${n}</h2><p>${desc}</p><div id="experiment"></div>${btn('open'+j,'Testar · '+p.nome,true)} ${jump(p.id,'Montagem')}`
  const area=$('experiment')
  if(typeof explorePart==='function')explorePart(k,area)
  if(k===1){
   const colors=['Preto','Marrom','Vermelho','Laranja','Amarelo','Verde','Azul','Violeta','Cinza','Branco']
   const inks=['#161616','#763717','#c92415','#ff8200','#ffd715','#157343','#126ac7','#7d36aa','#888','#fff']
   area.innerHTML=[0,1,2].map(j=>'<select aria-label="Faixa '+(j+1)+'">'+colors.map((n,x)=>x===0&&!j?'':`<option value="${x}" ${x===[3,0,1][j]?'selected':''}>${n}</option>`).join('')+'</select>').join('')+'<div id="bands"></div>'
   area.oninput=()=>{
    const values=[...area.querySelectorAll('select')].map(s=>+s.value)
    $('bands').innerHTML=`<svg viewBox="0 0 300 80"><path stroke="#777" stroke-width="4" d="M0 40H300"/><rect x="44" y="13" width="212" height="54" rx="21" fill="#d8b586"/>${[...values,10].map((x,i)=>`<rect x="${78+i*43}" y="13" width="13" height="54" fill="${inks[x]||'#bc9016'}"/>`).join('')}</svg><output>${((10*values[0]+values[1])*10**values[2]).toLocaleString('pt-BR')} Ω ±5%</output>`
   };area.oninput()
  }
  if(k===4||k===5){
   area.innerHTML=(k===4?'<button id="press">Pressionar / soltar</button>':rangeControl('dial','Girar o eixo',0,1023,512))+'<p id="sample" role="status"></p>'
   let down=false
   if(k===4){$('sample').textContent='HIGH';$('press').onclick=()=>{$('sample').textContent=(down=!down)?'LOW':'HIGH'}}
   else {area.oninput=()=>{$('sample').textContent='A0 = '+$('dial').value+' · '+(5*$('dial').value/1023).toFixed(2)+' V'};area.oninput()}
  }
 }
 $('catalog').onchange=change;change()
}
const samples=[
 ['Blink','Observe o LED L integrado ao Uno R3. Use apenas a placa e o cabo USB. Se nada piscar, confira a porta e a placa selecionadas. Desafio: encurte o pulso aceso.',`void setup() {
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}
void loop() {
  digitalWrite(13, HIGH);
  Serial.println(1);
  delay(1000);
  digitalWrite(13, LOW);
  Serial.println(0);
  delay(1000);
}`],
 ['Botão e LED','Ligue um botão entre D2 e GND com dois jumpers. Use o LED integrado. Ao pressionar, LOW invertido acende L. Se ficar aceso, confira se os contatos estão sempre unidos. Desafio: remova a inversão (!).',`void setup() {
  pinMode(2, INPUT_PULLUP);
  pinMode(13, OUTPUT);
  Serial.begin(9600);
}
void loop() {
  digitalWrite(13, !digitalRead(2));
  Serial.println(digitalRead(2));
  delay(100);
}`],
 ['PWM','Ligue D9 → resistor de 300 Ω → ânodo do LED. Cátodo → GND. Use protoboard e jumpers. O brilho alterna entre dois níveis. Se não acender, confira a polaridade. Desafio: compare 0 com 255.',`void setup() {
  pinMode(9, OUTPUT);
}
void loop() {
  analogWrite(9, 40);
  delay(800);
  analogWrite(9, 220);
  delay(800);
}`],
 ['Semáforo','D10 verde, D9 amarelo e D8 vermelho. Cada saída usa um resistor de 300 Ω e um LED até GND. Confira a ordem dos fios. Desafio: dobre a duração do amarelo.',`void setup() {
  pinMode(10, OUTPUT);
  pinMode(9, OUTPUT);
  pinMode(8, OUTPUT);
}
void loop() {
  digitalWrite(10, HIGH);
  delay(4000);
  digitalWrite(10, LOW);
  digitalWrite(9, HIGH);
  delay(1500);
  digitalWrite(9, LOW);
  digitalWrite(8, HIGH);
  delay(4000);
  digitalWrite(8, LOW);
}`]
]
// Gramática fechada. Nenhuma linha é executada como JavaScript.
function parseSketch(source){
 const ops=[],pins=new Set()
 let state=0,repeat,serial=false
 if(source.length>5000)throw Error('Limite de 5.000 caracteres.')
 source.split('\n').forEach((raw,line)=>{
  const s=raw.split('//')[0].trim()
  if(!s)return
  function fail(){throw Error('Linha '+(line+1)+': confira sintaxe, pino, faixa e configuração.')}
  if(!state&&/^void setup\(\)\s*\{$/.test(s)){state=1;return}
  if(state===2&&/^void loop\(\)\s*\{$/.test(s)){state=3;repeat=ops.length;return}
  if(state!==1&&state!==3)fail()
  if(s==='}'){state++;return}
  const match=s.match(/^(pinMode|digitalWrite|analogWrite|delay|Serial\.begin|Serial\.println)\(([^;]+)\);$/)
  if(!match)fail()
  const [,name,args]=match,fields=args.split(',').map(x=>x.trim()),[x,y]=fields
  const pin=Number(x),number=/^(0|[1-9]\d{0,4})$/.test(x)
  if(fields.length!==(['pinMode','digitalWrite','analogWrite'].includes(name)?2:1))fail()
  switch(name){
   case 'pinMode':
    if(state!==1||!number||(pin===2?y!=='INPUT_PULLUP':![8,9,10,13].includes(pin)||y!=='OUTPUT'))fail()
    pins.add(pin);break
   case 'digitalWrite':
    if(!number||!pins.has(pin)||pin===2||!(['HIGH','LOW'].includes(y)||pins.has(2)&&/^!?digitalRead\(2\)$/.test(y)))fail()
    break
   case 'analogWrite':
    if(x!=='9'||!pins.has(9)||!/^(0|[1-9]\d{0,2})$/.test(y)||+y>255)fail()
    break
   case 'delay':if(!number||pin<20||pin>10000)fail();break
   case 'Serial.begin':if(state!==1||x!=='9600')fail();serial=true;break
   case 'Serial.println':if(!serial||!(number&&pin<=32767||x==='digitalRead(2)'&&pins.has(2)))fail()
  }
  ops.push({name,line,x,y,pin})
 })
 if(state!==4||!ops.slice(repeat).some(o=>o.name==='delay'))throw Error('Complete setup e loop. Inclua delay no loop.')
 return {ops,repeat}
}
function editor(head,nav){
 lab.innerHTML=head+`<select id="sampleName" aria-label="Exemplo">${samples.map(([n])=>'<option>'+n+'</option>').join('')}</select><p id="guide"></p><div id="linksLab"></div>
 <div class="work"><div><textarea id="sourceEdit" spellcheck="false" aria-label="Sketch editável" maxlength="5000"></textarea>
 <button class="primary" id="runCode">Executar</button> <button id="pauseCode">Pausar</button> <button id="restart">Reiniciar</button> <button id="stepCode">Um passo</button> <button id="downloadCode">Baixar .ino</button> <button id="copyCode">Copiar</button> <button id="restore">Restaurar</button><p id="errCode" role="status"></p></div>
 <div class="instrument"><div id="leds"></div><button id="button2" aria-pressed="false">D2 · solto</button><pre id="trace"></pre><small>MONITOR SERIAL · 9600</small><button id="cleanSerial">Limpar</button><pre id="serialOut"></pre></div></div>
 <details><summary>Como funciona o interpretador didático</summary><p>Uma instrução por linha, com ponto e vírgula e comentários //. Use os cabeçalhos e chaves dos exemplos. setup configura uma vez. loop repete com pelo menos um delay de 20 a 10000 ms. O realce mostra a última escrita durante a espera.</p><p>pinMode em setup aceita OUTPUT para 8, 9, 10 e 13 ou INPUT_PULLUP para 2. digitalWrite aceita HIGH, LOW ou digitalRead(2) com ou sem !. analogWrite(9, 0 a 255) representa o brilho médio. Serial.begin(9600) habilita Serial.println com um inteiro de 0 a 32767 ou digitalRead(2). Use números decimais. Sem compilação AVR, variáveis ou outros comandos.</p></details>`+nav
 const edit=$('sourceEdit'),msg=$('errCode')
 let simulated=0,program,pc,task,pressed=false,values,until,left,last
 function lamps(){
  $('leds').innerHTML=[13,10,9,8].map((p,j)=>`<span><i style="background:${['#ffc34a','#7cffb2','#ffd632','#ff6852'][j]};opacity:${.1+.9*(values[p]||0)/255}"></i>D${p} · ${values[p]||0}</span>`).join('')
 }
 function trace(){
  $('trace').innerHTML=edit.value.split('\n').map((s,j)=>`<span class="${j===last?'hot':''}">${j+1}  ${hl(s)}</span>`).join('\n')
 }
 function reset(){
  clearTimeout(task);task=program=null;pc=left=simulated=0;values={};last=-1
  $('serialOut').textContent=msg.textContent='';lamps();trace()
 }
 function tick(single=false){
  for(;;){
   const o=program.ops[pc++]
   if(pc===program.ops.length)pc=program.repeat
   if(o.name==='digitalWrite'||o.name==='analogWrite'){
    values[o.pin]=o.name==='analogWrite'?+o.y:255*Number(({HIGH:true,LOW:false,'digitalRead(2)':!pressed,'!digitalRead(2)':pressed})[o.y])
    last=o.line
   }
   if(o.name==='Serial.println'){
    const out=$('serialOut')
    const line=simulated+" ms · "+(o.x==='digitalRead(2)'?Number(!pressed):o.x)
    out.textContent=(out.textContent+"\n"+line).split("\n").slice(-50).join("\n")
    out.scrollTop=out.scrollHeight
   }
   if(o.name==="delay")simulated+=o.pin
   if(single){
    last=o.line
    lamps();trace()
    msg.textContent='Linha '+(last+1)+' · '+o.name+(o.name==='delay'?' ('+o.pin+' ms simulados)':'')
    return
   }
   if(o.name==='delay'){
    if(last<0)last=o.line
    lamps()
    for(const el of $('trace').children)el.classList.toggle('hot',el===$('trace').children[last])
    msg.textContent='Linha '+(o.line+1)+' · espera de '+o.pin+' ms'
    until=performance.now()+o.pin;task=setTimeout(tick,o.pin);return
   }
  }
 }
 function run(){
  if(task)return
  try{program??=parseSketch(edit.value)}catch(e){msg.textContent=e.message;return}
  if(left){until=performance.now()+left;task=setTimeout(tick,left);left=0}else tick()
 }
 function pause(){if(task){left=Math.max(0,until-performance.now());clearTimeout(task);task=null;msg.textContent='Pausado'}}
 $('cleanSerial').onclick=()=>{$('serialOut').textContent=''}
 const draft=()=>'arduino-sketch-'+$('sampleName').selectedIndex
 function restore(original=false){
  const [,guide,source]=samples[$('sampleName').selectedIndex]
  $('guide').textContent=guide;edit.value=source
  try{
   if(original)storage.removeItem(draft())
   else edit.value=storage.getItem(draft())?.slice(0,5000)??source
  }catch{}
  wiringExercise($("sampleName").selectedIndex);reset()
 }
 $('button2').onclick=e=>{pressed=!pressed;e.target.setAttribute('aria-pressed',pressed);e.target.textContent=pressed?'D2 · pressionado':'D2 · solto'}
 $('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText(edit.value);msg.textContent='Copiado'}catch{edit.select();msg.textContent='Código selecionado. Use Ctrl+C ou Copiar.'}}
 $('sampleName').onchange=()=>restore()
 $('restore').onclick=()=>restore(true)
 $('stepCode').onclick=()=>{
  pause();left=0
  try{program??=parseSketch(edit.value);tick(true)}catch(e){msg.textContent=e.message}
 }
 $('downloadCode').onclick=()=>download('arduino_'+$('sampleName').selectedIndex+'.ino',edit.value,'text/plain')
 $('runCode').onclick=run;$('pauseCode').onclick=pause
 $('restart').onclick=()=>{reset();run()}
 edit.oninput=()=>{
  reset()
  try{storage.setItem(draft(),edit.value)}catch{msg.textContent='Edição temporária. Baixe o arquivo para guardar.'}
 }
 const hide=()=>{if(document.hidden)pause()}
 document.addEventListener('visibilitychange',hide)
 cleanup=()=>{clearTimeout(task);document.removeEventListener('visibilitychange',hide)}
 restore()
}

// Exercício de conexão com circuito fixo e terminais selecionáveis.
function wiringExercise(k){
 const sets=[
  [['LED L integrado','D13']],
  [['Botão → GND','D2'],['LED L integrado','D13']],
  [['300 Ω → LED → GND','D9']],
  [['300 Ω → verde → GND','D10'],['300 Ω → amarelo → GND','D9'],['300 Ω → vermelho → GND','D8']]
 ]
 const root=$('linksLab'), rows=sets[k]
 root.innerHTML=`<details><summary>Montagem virtual · escolha os pinos</summary>
 <p>Relacione o circuito ao exemplo original. Em cada LED externo, o ânodo recebe o sinal pelo resistor e o cátodo vai ao GND. O botão usa o pull-up interno de D2.</p>
 ${rows.map(([label],j)=>`<label style="display:block;margin:10px 0"><select aria-label="Pino para ${label}" id="wire${j}"><option value="">Pino</option>${['D2','D8','D9','D10','D13'].map(pin=>'<option>'+pin+'</option>').join('')}</select> ─── ${label}</label>`).join('')}
 <button id="testWire">Conferir ligações</button><p role="status" id="wireNote"></p>
 <div class="fig">${k===3?bb(P[0].bb):wiring({blocks:[{name:k===1?'Botão e LED':k?'LED externo':'LED da placa',terms:rows.map(([label,from])=>({label:label.split(' → ')[k===2?1:0],from,...(k===2?{via:'300 Ω'}:{})})).concat(k?[{label:k===1?'Outro contato':'Cátodo',from:'GND'}]:[])}]})}</div></details>`
 $('testWire').onclick=()=>{
  const bad=rows.findIndex(([,pin],j)=>$('wire'+j).value!==pin)
  $('wireNote').textContent=bad<0?'Ligações corretas. Execute o exemplo e compare os níveis.':'Revise '+rows[bad][0]+'. Procure o pino em setup e confira o diagrama.'
 }
}

function navigate(id){
 if(location.hash!=='#'+id)history.pushState(null,'','#'+id)
 route()
}
function route(){
 const id=location.hash.slice(1)
 if(id==='placa'){render('home');$('explorer').open=true;$('explorer').scrollIntoView();return}
 const project=P.findIndex(p=>'guia-'+p.id===id)
 if(project>=0){
  data.active=true
  data.current=project
  return render('lesson')
 }
 if(['map','review','home','book','code','kitView','ohm','index','finish','practice','lab'].includes(id))return render(id)
 const target=$(id)
 if(id&&target&&book.contains(target)){
 render('book')
 target.scrollIntoView()
 }else render(data.active?'lesson':'home')
}
window.addEventListener('hashchange',route)
route()
