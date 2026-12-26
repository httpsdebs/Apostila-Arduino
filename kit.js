'use strict'
function explorePart(k,area){
 const range=rangeControl
 const controls={
  0:'<label>Cor <select id="ledColor"><option>Vermelho</option><option>Verde</option><option>Amarelo</option></select></label><label><input type="checkbox" id="invert"> Inverter polaridade</label>'+range('intensity','Brilho PWM',0,255,180),
  2:'<label><input type="checkbox" id="inside"> Mostrar conexões internas</label>'+range('column','Coluna do contato A',1,8,4),
  6:range('frequency','Frequência (Hz)',100,1500,440)+range('duration','Duração (ms)',50,1000,250)+range('volume','Volume (%)',0,100,15)+'<button id="listen">Ouvir</button><button id="silence">Silenciar</button>',
  7:range('light','Iluminação relativa (%)',0,100,50),
  11:'<div id="bars">'+[...'abcdefg'].map(l=>'<label><input type="checkbox"> '+l+'</label>').join('')+'</div>'+range('digit','Algarismo',0,9,2),
  12:range('distance','Posição do obstáculo (cm)',2,400,100),
  13:range('servo','Posição solicitada (graus)',40,140,90)
 }
 if(!controls[k])return
 area.innerHTML=controls[k]+'<div id="experimentView"></div><output id="reading"></output>'
 const svg=html=>{$('experimentView').innerHTML='<svg viewBox="0 0 300 128" aria-hidden="true">'+html+'</svg>'}
 const val=id=>Number($(id).value)
 const msg=text=>{$('reading').textContent=text}
 const segments=[...m.segments,'abc','abcdefg','abcdfg']
 if(k===6){
  let tone
  $('silence').onclick=()=>{tone?.stop();tone=null;msg('Sem som')}
  $('listen').onclick=async()=>{
   try{
    tone?.stop()
    audio??=new AudioContext()
    await audio.resume()
    tone=audio.createOscillator()
    const gain=audio.createGain()
    gain.gain.value=val('volume')*.001
    tone.frequency.value=val('frequency')
    tone.connect(gain).connect(audio.destination)
    tone.start();tone.stop(audio.currentTime+val('duration')/1000)
   }catch{msg('Áudio indisponível. Use a leitura de frequência.')}
  }
 }
 area.oninput=e=>{
  if(k===0){
   const on=!$('invert').checked
   const color=['#ff4729','#16b851','#ffc21e'][$('ledColor').selectedIndex]
   svg(`<path d="M136 121V78M164 110V78" stroke="#768a94" stroke-width="4"/><path d="M117 83V50a33 33 0 0 1 66 0v33Z" fill="${color}" fill-opacity="${on?.15+.85*val('intensity')/255:.1}" stroke="#485455"/>`)
   msg((on?'Ânodo (+) à esquerda, cátodo (−) à direita. PWM '+val('intensity')+'/255.':'Invertido, sem emissão neste modelo.')+' Mantenha o resistor em série para limitar a corrente.')
  }
  if(k===2){
   const x=val('column')*30+15
   svg('<rect width="300" height="128" fill="#eee9db"/><path d="M20 64H280" stroke="#888"/>'+($('inside').checked?'<path d="M'+x+' 15v40M20 6H280M20 122H280" stroke="#00838a" stroke-width="5"/>':'')+Array.from({length:80},(_,i)=>'<circle r="3" cx="'+(45+i%8*30)+'" cy="'+(15+Math.floor(i/8)*10+(i>=40?8:0))+'" fill="'+(i%8===val('column')-1&&i<40?'#d94545':'#444')+'"/>').join(''))
   msg('Coluna '+val('column')+' · A–E unidos. F–J estão do outro lado da canaleta. Barramentos horizontais ilustrados sem interrupção.')
  }
  if(k===6)msg(val('frequency')+' Hz · '+val('duration')+' ms · '+val('volume')+'%')
  if(k===7){
   const r=100000/(1+val('light')*.99),u=5*10000/(r+10000)
   msg('Luz '+val('light')+'% · '+Math.round(r)+' Ω · '+u.toFixed(2)+' V · A0 ≈ '+Math.round(1023*u/5)+'. Divisor ilustrativo com LDR acima e 10 kΩ abaixo. Curva aproximada, sem calibração em lux.')
  }
  if(k===11){
   const boxes=[...$('bars').querySelectorAll('input')]
   if(!e||e.target===$('digit'))boxes.forEach((b,i)=>b.checked=segments[val('digit')].includes('abcdefg'[i]))
   const letters=boxes.map((b,i)=>b.checked?'abcdefg'[i]:'').join('')
   const number=segments.indexOf(letters)
   svg(['M130 10h40','M175 14v45','M175 67v45','M130 116h40','M125 67v45','M125 14v45','M130 63h40'].map((d,i)=>'<path d="'+d+'" stroke-width="8" stroke="'+(boxes[i].checked?'#d94545':'#b4baba')+'"/>').join(''))
   msg((number<0?'Combinação livre':'Algarismo '+number)+' · '+(letters||'apagado')+'. Cada saída a–g do 4511 corresponde a uma barra. Confira a pinagem do seu display.')
  }
  if(k===12){
   const d=val('distance'),x=42+d*.59
   svg(`<rect x="5" y="29" width="30" height="70" fill="#006d73"/><path d="M36 43H${x}V83H36" stroke="#00838a" class="flow" fill="none" stroke-width="3"/><rect x="${x}" y="10" width="12" height="108" fill="#c47a45"/>`)
   msg(d+' cm · eco em '+(20*d/343).toFixed(2)+' ms para 343 m/s. Distância = velocidade × tempo / 2.')
  }
  if(k===13){
   const angle=val('servo')
   if(!$('arm'))svg('<rect x="99" y="38" width="102" height="73" rx="6" fill="#126ac7"/><path id="arm" d="M150 80h65" stroke="#a6b9b8" stroke-width="14" stroke-linecap="round"/>')
   $('arm').style.transform='rotate('+(-angle)+'deg)'
   msg(angle+'° · faixa do projeto. Use fonte dimensionada para a carga e GND comum.')
  }
 }
 area.oninput()
}
