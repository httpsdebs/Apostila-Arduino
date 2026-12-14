'use strict'
const $=id=>document.getElementById(id)
const lab=$('lab'), book=$('book'), m=motor
let storage
try {storage=localStorage} catch {}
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
 i=where==='lesson'?data.current:0
 lesson=where==='lesson'?data.lessons[i]:m.fresh(0)
 v=lesson.values
 const [q,options,,why,goal]=tasks[i]
 const stage=lesson.stage
 let content
 if(where==='map')content=roadmap()
 else if(where==='review')content=`<h1>Revisar erros</h1><p>${data.errors.length?'Refaça a estação para retirar o erro da lista.':'Nenhum erro pendente.'}</p>${data.errors.map(j=>row(btn('retry'+j,P[j].nome+' · '+tasks[j][0]))).join('')}${row(btn('map','Voltar ao mapa'))}`
 else {
 const intro=where==='home'?`<small>CADERNO DE BANCADA / V8</small><h1>Arduino<br>do Zero</h1><p>Acenda o primeiro LED. Siga o sinal do pino até a protoboard e descubra o que cada linha faz.</p>${row(btn('map','Treinar →',true)+btn('book','Consultar apostila'))}${progress()}${nextLesson()>=0?btn('open'+nextLesson(),'Próximo · '+P[nextLesson()].nome):'Trilha concluída!'}`:
 `<small>0${i+1} / 08 · ${['PREVER','TESTAR','AJUSTAR','CONCLUÍDA'][stage]}</small><h1>${P[i].nome}</h1>`+
 [ `<h2>${q}</h2>${row(options.map((o,j)=>btn('answer'+j,o)).join(''))}`,
 `<p>✓ ${why}</p><h2>Teste na bancada</h2><p>${['Ligue o circuito e observe a troca de pinos.','Experimente uma tecla.','Interrompa o feixe ou varie A0.','Mova o potenciômetro.','Troque a cor ou altere um canal.','Lance o dado virtual.','Aproxime o obstáculo.','Mova o joystick ou pressione D2.'][i]}</p>${btn('adjust','Ajustar →',true)}`,
 `<h2>${goal}</h2>${btn('check','Conferir ajuste',true)}`,
 `<h2>✓ Ajuste confirmado</h2><p>${why}</p>${row((nextLesson()>=0?btn('open'+nextLesson(),'Seguir · '+P[nextLesson()].nome,true):btn('map','Trilha concluída',true))+btn('retry'+i,'Refazer'))}`][stage]+
 `<p class="feedback" role="status" id="feedback"></p>${row(btn('physical','Montagem física ↗')+btn('map','Mapa'))}`
 content=`<div class="split"><div>${intro}</div>${where==='lesson'&&!stage?`<div class="scene">PISTA / ${P[i].tag}<pre style="white-space:pre-wrap">${esc([P[0].blocos[0].code,'pinMode(botoes[i], INPUT_PULLUP);','if (luz < limite) {','map(leitura, 0, 1023, 0, 255);','// {vermelho, verde, azul}\n{255, 0, 255}', 'mostrarNumero(random(1, 7));','if (cm > 50) ...\nelse if (cm > 20) ...\nelse ...','if (digitalRead(joyBotao) == LOW)\n  servoGarra.write(anguloMin);'][i])}</pre><p>${P[i].aprende.join(' · ')}</p></div>`:scene()}</div>`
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
 msg=i===3?`A0 ${x} → analogWrite(D9, ${m.pwm(x)})`:`PWM RGB (${rgb.join(', ')})`
 }else if(i===5){
 const lit=m.segments[x]
 art=['M170 12h60','M237 19v54','M237 87v54','M170 148h60','M163 87v54','M163 19v54','M170 80h60'].map((d,j)=>`<path d="${d}" stroke="${lit.includes('abcdefg'[j])?'#ff664f':'#172c28'}" stroke-width="10" stroke-linecap="round"/>`).join('')
 msg=`${x} → DCBA ${x.toString(2).padStart(4,'0')} → ${lit.split('').join(' · ')}`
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
 if(e.target.type!=='range')return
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
 if(location.hash)history.replaceState(null,'',location.href.split('#')[0])
 if(['map','review','book','home'].includes(a))return render(a)
 if(a==='physical'){
 const target=P[i].id
 render('book')
 location.hash=target
 return
 }
 if(a.startsWith('open')||a.startsWith('retry')){
 data.active=true; data.current=j
 if(a.startsWith('retry'))data.lessons[j]=m.fresh(j)
 return render('lesson')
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
 lesson.tried=true
 if(a==='power'){playing=!playing;schedule()}
 if(a==='step'){playing=false;v[0]=m.next(v[0]);schedule(true)}
 if(a==='reset'){playing=false;lesson.tried=false;v[0]=0;v[1]=1500;schedule(true)}
 if(a==='yellow'){v[1]=3500-v[1];schedule(true)}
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
function route(){
 const target=$(location.hash.slice(1))
 if(target&&book.contains(target)){
 render('book')
 target.scrollIntoView()
 }else render(data.active?'lesson':'home')
}
window.addEventListener('hashchange',route)
route()
