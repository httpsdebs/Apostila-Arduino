function laboratory(){
 const {ports,valid,analyze,sample}=circuito
 const options=ports.map(x=>'<option>'+x+'</option>').join('')
 lab.innerHTML=`<h1 tabindex="-1">Bancada de fios</h1>
 <p>Monte um único ramo com LED vermelho e resistor. Escolha dois terminais no desenho ou nas listas. Cada trio vertical conduz internamente. A canaleta separa os lados.</p>
 <div class="work"><div><label>De <select id="from">${options}</select></label>
 <label>até <select id="to">${options}</select></label>
 <button id="attach" class="primary">Ligar fio</button>
 <label>Resistor (Ω) <input id="ohms" type="number" value="300" min="100" max="10000"></label>
 <label><input type="checkbox" id="switch"> Fechar S1–S2</label>
 <label><input type="checkbox" id="level" checked> D9 em HIGH</label>
 <p id="diagnosis" role="status"></p><output id="continuity"></output>
 <div class="row"><button id="example">Exemplo</button><button id="undo">Desfazer</button><button id="redo">Refazer</button><button id="clear">Limpar</button><button id="store">Salvar fios</button><button id="load">Carregar fios</button></div>
 <p id="message" role="status"></p></div>
 <div><div id="patch"></div><div id="wires"></div></div></div>
 <p>Ensaio ideal com 5 V, queda fixa no LED e fios sem resistência. Continuidade indica união direta por contato ou fio. A leitura só vale para o ramo suportado. Não reproduza falhas em hardware.</p>
 ${action('ohm','Lei de Ohm')} ${action('code','Editor')}`
 let edges=[],past=[],future=[],first=null
 const pos=[[55,60],[55,125],[55,190],[168,60],[272,60],[368,60],[468,60],[368,170],[468,170],
 ...Array.from({length:12},(_,i)=>[162+106*Math.floor(i/6)+50*(Math.floor(i/3)%2),145+42*(i%3)])]
 function draw(){
  const state=analyze(edges,Number($('ohms').value),$('switch').checked,$('level').checked)
  $('diagnosis').textContent=state.message
  $('continuity').textContent=state.same?'Continuidade entre os pontos selecionados: '+(state.same($('from').value,$('to').value)?'sim':'não'):''
  $('undo').disabled=!past.length
  $('redo').disabled=!future.length
  $('patch').innerHTML=`<svg viewBox="0 0 530 282" role="img" aria-label="Placa, resistor, LED, botão e protoboard">
  <rect width="530" height="282" fill="#10282b"/><rect x="6" y="10" width="98" height="250" rx="8" fill="#006d73"/>
  <rect x="128" y="110" width="215" height="160" rx="5" fill="#c3d0c9"/><path d="M240 110V270" stroke="#728789" stroke-width="10"/>
  <path d="M168 60H272M368 60H468M368 170L452 ${$('switch').checked?170:132}" stroke="white" stroke-width="5"/>
  <rect x="195" y="49" width="50" height="22" fill="#d9b88c"/>
  <circle cx="418" cy="60" r="19" fill="${state.ma?'#ff4d41':'#713936'}"/>
  ${edges.map(([a,b],i)=>{
    const [x,y]=pos[ports.indexOf(a)],[u,v]=pos[ports.indexOf(b)]
    return `<path d="M${x} ${y} Q${(x+u)/2} ${Math.min(y,v)-45} ${u} ${v}" stroke="${['#ffc21e','#6bf3cf','#ff9579'][i%3]}" stroke-width="4" fill="none"/>`
   }).join('')}
  ${ports.map((port,i)=>`<g data-terminal="${port}" transform="translate(${pos[i]})" style="cursor:pointer"><circle r="17" fill="${first===port?'#ffc21e':'#fff8e4'}"/><text text-anchor="middle" y="5" fill="#10191b" font-size="14">${port}</text></g>`).join('')}</svg>`
  $('wires').innerHTML=edges.map(([a,b],i)=>`<button data-remove="${i}">Remover ${a} – ${b}</button>`).join('')
 }
 function commit(next){
  if(!valid(next)){$('message').textContent='Selecione dois terminais distintos. Máximo de 32 fios.';return}
  past.push(edges);past=past.slice(-60);future=[];edges=next;first=null;$('message').textContent='';draw()
 }
 $('from').value='D9';$('to').value='a1'
 $('attach').onclick=()=>commit([...edges,[$('from').value,$('to').value]])
 $('patch').onclick=e=>{
  const x=e.target.closest('[data-terminal]')?.dataset.terminal
  if(!x)return
  if(first){$('to').value=x;$('attach').click()}
  else{first=x;$('from').value=x;draw()}
 }
 $('wires').onclick=e=>{if(e.target.dataset.remove!==undefined)commit(edges.filter((_,i)=>i!==Number(e.target.dataset.remove)))}
 for(const key of ['from','to','level','ohms','switch'])$(key).oninput=draw
 $('example').onclick=()=>commit(sample)
 $('clear').onclick=()=>commit([])
 $('undo').onclick=()=>{future.push(edges);edges=past.pop();first=null;draw()}
 $('redo').onclick=()=>{past.push(edges);edges=future.pop();first=null;draw()}
 $('store').onclick=()=>{
  try{storage.setItem('arduino-fios',JSON.stringify(edges));$('message').textContent='Fios salvos.'}
  catch{$('message').textContent='Não foi possível salvar.'}
 }
 $('load').onclick=()=>{
  try{const saved=JSON.parse(storage.getItem('arduino-fios'));if(!valid(saved))throw Error();commit(saved)}
  catch{$('message').textContent='Nenhuma montagem válida encontrada.'}
 }
 draw()
}
