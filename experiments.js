'use strict';
// Mesmas funções e limites do motor original. Sem alterar o progresso da apostila.
(function(root){
  const M=typeof module==='object'?require('./motor.js'):motor;
  const ids=['semaforo','dimmer','piano','pixel','missao','dado','re','garra'];
  const colors=['#f06b62','#7be495','#61a6ff','#ffe260','#6bf1ea','#e284ff','#f3f4e9'];
  const names=['Vermelho','Verde','Azul','Laranja','Ciano','Magenta','Branco'];
  const presets=[[255,0,0],[0,255,0],[0,0,255],[255,100,0],[0,255,255],[255,0,255],[255,255,255]];
  const notes=['Dó','Ré','Mi','Fá'];
  const fresh=id=>({
    dimmer:{x:512},piano:{note:-1,sound:true},pixel:{x:1023,color:0},
    missao:{x:1023,sound:false},dado:{n:0,rolling:false},
    re:{x:80,sound:false},garra:{x:512,grip:false}
  }[id]||{});
  const get=(id,s)=>({
    dimmer:()=>({pwm:M.pwm(s.x)}),
    piano:()=>({hz:M.notes[s.note]||0,pin:s.note<0?'—':'D'+(s.note+2)}),
    pixel:()=>({rgb:M.rgb([...presets[s.color],s.x]),color:names[s.color]}),
    missao:()=>({alarm:M.alarm(s.x)}),
    dado:()=>({n:s.n,bits:s.n.toString(2).padStart(4,'0'),lit:M.segments[s.n]}),
    re:()=>({zone:M.zone(s.x),duration:[0,100,60][M.zone(s.x)],period:[0,460,160][M.zone(s.x)]}),
    garra:()=>({angle:M.angle([s.x,+s.grip])})
  }[id]||(()=>({})))();
  if(typeof module==='object'){module.exports={ids,fresh,get,presets};return;}
  const $=id=>document.getElementById(id);
  const canvas=$('exp-canvas'),ctx=canvas.getContext('2d'),controls=$('exp-controls'),code=$('exp-code');
  const buttons=[...document.querySelectorAll('[data-experiment]')],states=Object.fromEntries(ids.map(id=>[id,fresh(id)]));
  const settings={
    semaforo:['Semáforo','Uma luz acesa.','Avance uma etapa e observe qual saída digital fica em HIGH.'],
    dimmer:['Dimmer LED','Da leitura ao brilho.','Mova o potenciômetro: o brilho muda conforme o PWM que o Arduino envia.','Potenciômetro A0 · LED D9','dimmer.ino','O map() converte a leitura de 0 a 1023 em PWM de 0 a 255. O brilho mostrado é ilustrativo.'],
    piano:['Piano','Um toque. Uma frequência.','Escolha uma tecla. Observe o pino de entrada, a frequência e a vibração do buzzer.','Botões D2–D5 · buzzer D8','piano.ino','INPUT_PULLUP mantém os botões em HIGH em repouso. A entrada vai para LOW ao pressionar. A amostra sonora é curta e opcional.'],
    pixel:['Pixel RGB','Três canais. Uma cor.','Troque a cor e varie o potenciômetro. Veja os três valores PWM se combinarem no LED.','A0 · D2 · RGB D9/D10/D11','pixel.ino','O botão percorre a tabela de sete cores. O potenciômetro multiplica cada canal por um fator de 0 a 1. LED de cátodo comum.'],
    missao:['Missão Impossível','Quando o feixe some.','Interrompa o feixe virtual ou varie a luz. O alarme dispara quando a leitura cai abaixo de 500.','LDR A0 · LED D9 · buzzer D8','missao.ino','O limite 500 é um valor de exemplo. O sensor físico deve ser calibrado na montagem.'],
    dado:['Dado Eletrônico','Um número. Sete segmentos.','Lance o dado e acompanhe a contagem, os quatro bits e os segmentos acesos no display.','Botão D6 · D2–D5 · decodificador','dado.ino','O sketch sorteia 12 números preliminares com atrasos crescentes e, por fim, fixa o resultado de 1 a 6.'],
    re:['Sensor de Ré','Distância vira alerta.','Aproxime o obstáculo virtual. Observe a mudança de LED e a cadência dos bipes.','TRIG D9 · ECHO D10 · LEDs D5–D7','sensor_re.ino','A simulação recebe a distância já calculada. Verde: acima de 50 cm; amarelo: 21–50 cm; vermelho: até 20 cm.'],
    garra:['Garra Robótica','Do gesto ao movimento.','Mova o eixo X do joystick ou pressione o botão para abrir a garra.','Joystick A0/D2 · servo D9','garra.ino','O eixo X é convertido em 40° a 140°. O botão em LOW envia 40°. A abertura desenhada é ilustrativa e depende da montagem física.']
  };
  const snippets={
    dimmer:['int leitura = analogRead(A0);','int brilho = map(leitura, 0, 1023, 0, 255);','analogWrite(9, brilho);'],
    piano:['// Dentro do loop de cada botão:','if (digitalRead(botoes[i]) == LOW) {\n  tone(buzzer, notas[i]);\n  algumApertado = true;\n}','if (!algumApertado) {\n  noTone(buzzer);\n}'],
    pixel:['if (digitalRead(botao) == LOW) {\n  corAtual = (corAtual + 1) % 7;\n  delay(250);\n}','int leitura = analogRead(pot);\nfloat fator = leitura / 1023.0;','analogWrite(pinoR, cores[corAtual][0] * fator);\nanalogWrite(pinoG, cores[corAtual][1] * fator);\nanalogWrite(pinoB, cores[corAtual][2] * fator);'],
    missao:['int luz = analogRead(ldr);','if (luz < limite) {\n  digitalWrite(ledAlarme, HIGH);\n  tone(buzzer, 1000);\n}','else {\n  digitalWrite(ledAlarme, LOW);\n  noTone(buzzer);\n}'],
    dado:['for (int i = 0; i < 12; i++) {\n  mostrarNumero(random(1, 7));\n  delay(60 + i * 12);\n}','int resultado = random(1, 7);','mostrarNumero(resultado);\n// D2–D5 enviam os bits ao chip.'],
    re:['long cm = medirDistancia();','if (cm > 50) {\n  digitalWrite(ledVerde, HIGH);\n  noTone(buzzer);\n}','else if (cm > 20) {\n  digitalWrite(ledAmarelo, HIGH);\n  tone(buzzer, 1000, 100);\n  delay(400);\n}','else {\n  digitalWrite(ledVermelho, HIGH);\n  tone(buzzer, 1000, 60);\n  delay(100);\n}'],
    garra:['int leitura = analogRead(joyX);\nint angulo = map(leitura, 0, 1023, 40, 140);','servoGarra.write(angulo);','if (digitalRead(joyBotao) == LOW) {\n  servoGarra.write(40);\n}']
  };
  let active='semaforo',rollTimer=0,beepTimer=0,beep=false,visible=true,soundCtx=null,voice=null;
  let action='',servoVisual=90,servoFrame=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function stopSound(){if(voice){try{voice.stop()}catch{}voice=null}}
  function tone(hz,ms){
    if(!hz||document.hidden||!visible)return;
    try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      soundCtx??=new AC(); if(soundCtx.state==='suspended')soundCtx.resume().catch(()=>{});
      stopSound();const osc=soundCtx.createOscillator(),gain=soundCtx.createGain(),t=soundCtx.currentTime;
      osc.type='sine';osc.frequency.value=hz;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.045,t+.012);gain.gain.setValueAtTime(.045,t+Math.max(.014,ms/1000-.025));gain.gain.linearRampToValueAtTime(0,t+ms/1000);
      osc.connect(gain);gain.connect(soundCtx.destination);osc.start(t);osc.stop(t+ms/1000+.01);voice=osc;
    }catch{}
  }
  function cancelRoll(){clearTimeout(rollTimer);rollTimer=0;if(states.dado.rolling){states.dado.rolling=false;states.dado.n=M.roll()}}
  function cancelBeep(){clearTimeout(beepTimer);beepTimer=0;beep=false;stopSound()}
  function setStatus(txt){if($('exp-status').textContent!==txt)$('exp-status').textContent=txt}
  function range(label,min,max,value,unit=''){return '<label class="exp-range" for="exp-range"><span>'+label+'</span><output id="exp-value">'+value+unit+'</output><input id="exp-range" type="range" min="'+min+'" max="'+max+'" value="'+value+'" step="1"></label>'}
  function btn(act,label,pressed){return '<button type="button" class="button'+(act==='roll'?' primary':'')+'" data-action="'+act+'"'+(pressed===undefined?'':' aria-pressed="'+pressed+'"')+'>'+label+'</button>'}
  const row=(...content)=>'<div class="exp-control-row">'+content.join('')+'</div>';
  function buildControls(){
    const s=states[active];let html='';
    if(active==='dimmer')html=range('Potenciômetro A0',0,1023,s.x);
    if(active==='piano')html=row(...notes.map((n,i)=>btn('note'+i,'D'+(i+2)+' · '+n,s.note===i)),btn('release','Soltar'))+row(btn('sound',s.sound?'Som ligado':'Ativar som',s.sound));
    if(active==='pixel')html=range('Brilho A0',0,1023,s.x)+row(btn('color','D2 · Próxima cor'));
    if(active==='missao')html=range('Luz em A0',0,1023,s.x)+row(btn('beam',M.alarm(s.x)?'Restaurar o feixe':'Interromper o feixe'),btn('sound',s.sound?'Som ligado':'Ativar som',s.sound));
    if(active==='dado')html=row(btn('roll','D6 · Lançar dado'),btn('reset','Reiniciar'));
    if(active==='re')html=range('Distância do obstáculo',0,400,s.x,' cm')+row(btn('sound',s.sound?'Som ligado':'Ativar som',s.sound));
    if(active==='garra')html=range('Joystick X · A0',0,1023,s.x)+row(btn('grip',s.grip?'Soltar D2':'Pressionar D2 · abrir',s.grip));
    controls.innerHTML=html;
  }
  function renderReadings(rows){$('exp-readings').replaceChildren(...rows.map(([k,v])=>{const d=document.createElement('div');d.className='exp-reading';const a=document.createElement('span'),b=document.createElement('strong');a.textContent=k;b.textContent=v;d.append(a,b);return d}))}
  function paint(){
    if(active==='semaforo')return;
    const s=states[active],v=get(active,s);let highlight=[],status='',read=[];
    if(active==='dimmer'){highlight=[0,1,2];status=v.pwm===0?'LED apagado':'LED · '+Math.round(v.pwm/255*100)+'%';read=[['Entrada A0',s.x],['PWM D9',v.pwm+' / 255'],['Ciclo ativo',Math.round(v.pwm/255*100)+'%']]}
    if(active==='piano'){highlight=v.hz?[1]:[2];status=v.hz?notes[s.note]+' · '+v.hz+' Hz':'Buzzer em silêncio';read=[['Botão',v.pin],['Entrada',v.hz?'LOW':'HIGH'],['D8',v.hz?v.hz+' Hz':'noTone()']]}
    if(active==='pixel'){highlight=action==='color'?[0,1,2]:[1,2];status=v.color+' · '+Math.round(s.x/1023*100)+'%';read=[['Vermelho · D9',v.rgb[0]],['Verde · D10',v.rgb[1]],['Azul · D11',v.rgb[2]]]}
    if(active==='missao'){highlight=[0,v.alarm?1:2];status=v.alarm?'Alarme acionado':'Feixe detectado';read=[['Leitura A0',s.x],['LED D9',v.alarm?'HIGH':'LOW'],['Buzzer D8',v.alarm?'1000 Hz':'noTone()']]}
    if(active==='dado'){highlight=s.rolling?[0]:s.n?[1,2]:[];status=s.rolling?'Sorteando…':s.n?'Resultado: '+s.n:'Pronto para lançar';read=[['Resultado',s.n||'—'],['DCBA · D5 D4 D3 D2',v.bits],['Barras acesas',v.lit.split('').join(' · ')]]}
    if(active==='re'){highlight=[0,v.zone+1];status=['Livre','Atenção','Muito próximo'][v.zone];read=[['Distância',s.x+' cm'],['LED ativo','D'+(v.zone+5)],['Buzzer D8',v.zone?'1000 Hz · '+v.duration+' ms':'Silêncio'],['Intervalo de pulso',v.zone?v.period+' ms':'—']]}
    if(active==='garra'){highlight=s.grip?[0,2]:[0,1];status='Servo · '+v.angle+'°';read=[['Joystick A0',s.x],['Botão D2',s.grip?'LOW':'HIGH'],['Servo D9',v.angle+'°']]}
    setStatus(status);canvas.setAttribute('aria-label',settings[active][0]+' — '+status);renderReadings(read);[...code.children].forEach((el,i)=>el.classList.toggle('active',highlight.includes(i)));
    if($('exp-range'))$('exp-value').value=s.x+(active==='re'?' cm':'');
    controls.querySelectorAll('[data-action]').forEach(b=>{
      const a=b.dataset.action;if(a==='sound'){b.setAttribute('aria-pressed',String(s.sound));b.textContent=s.sound?'Som ligado':'Ativar som';}
      if(a.startsWith('note'))b.setAttribute('aria-pressed',String(s.note===+a.slice(4)));
      if(a==='grip'){b.setAttribute('aria-pressed',String(s.grip));b.textContent=s.grip?'Soltar D2':'Pressionar D2 · abrir'}
      if(a==='beam')b.textContent=v.alarm?'Restaurar o feixe':'Interromper o feixe';
      if(a==='roll')b.disabled=!!s.rolling;
    });if(active==='garra')animateServo(v.angle);else draw();
  }
  function animateServo(target){
    cancelAnimationFrame(servoFrame);servoFrame=0;
    if(reduced.matches||Math.abs(target-servoVisual)<.2){servoVisual=target;draw();return}
    const from=servoVisual,t0=performance.now(),duration=160;
    function frame(t){if(active!=='garra')return;const p=Math.min(1,(t-t0)/duration);servoVisual=from+(target-from)*(1-Math.pow(1-p,3));draw();if(p<1)servoFrame=requestAnimationFrame(frame);else servoFrame=0}
    servoFrame=requestAnimationFrame(frame);
  }
  function startBeeper(){
    cancelBeep();if(active!=='re'||document.hidden||!visible)return;
    const v=get(active,states.re);if(!v.zone){draw();return}
    const pulse=()=>{if(active!=='re'||document.hidden||!visible)return;const current=get('re',states.re);if(!current.zone){beep=false;draw();return}beep=!reduced.matches;draw();if(states.re.sound)tone(1000,current.duration);beepTimer=setTimeout(()=>{beep=false;if(!reduced.matches)draw();beepTimer=setTimeout(pulse,current.period-current.duration)},current.duration)};
    pulse();
  }
  function activate(id){
    if(!ids.includes(id))return;
    cancelRoll();cancelBeep();cancelAnimationFrame(servoFrame);servoFrame=0;active=id;action='';if(id==='garra')servoVisual=get(id,states[id]).angle;
    const index=ids.indexOf(id),c=settings[id];
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.experiment===id)));
    $('experiment-name').textContent=c[1];$('experiment-instruction').textContent=c[2];$('experiment-index').textContent=String(index+1).padStart(2,'0')+' / 08';
    $('traffic-preview').hidden=id!=='semaforo';$('experiment-preview').hidden=id==='semaforo';
    $('experiment-link').href='Arduino%20do%20Zero.html?estacao='+id;
    $('experiment-link').textContent='Experimentar '+(id==='semaforo'?'o semáforo completo':c[0]+' na apostila')+' ↗';
    $('exp-prev').disabled=index===0;$('exp-next').disabled=index===ids.length-1;
    if(id!=='semaforo'){
      $('exp-device').textContent=c[3];$('exp-file').textContent=c[4];$('exp-caption').textContent=c[5];
      code.replaceChildren(...snippets[id].map(t=>{const el=document.createElement('span');el.textContent=t;return el}));
      buildControls();paint();if(id==='re')startBeeper();
    }
    document.dispatchEvent(new CustomEvent('experimentchange',{detail:id}));
  }
  buttons.forEach(b=>b.addEventListener('click',()=>activate(b.dataset.experiment)));
  $('exp-prev').addEventListener('click',()=>{activate(ids[ids.indexOf(active)-1]);buttons[ids.indexOf(active)].focus({preventScroll:true})});
  $('exp-next').addEventListener('click',()=>{activate(ids[ids.indexOf(active)+1]);buttons[ids.indexOf(active)].focus({preventScroll:true})});
  controls.addEventListener('input',e=>{
    if(e.target.id!=='exp-range')return;
    const before=active==='missao'&&M.alarm(states.missao.x);
    states[active].x=Number(e.target.value);action='range';paint();if(active==='re')startBeeper();
    if(active==='missao'&&states.missao.sound){const now=M.alarm(states.missao.x);if(!before&&now)tone(1000,250);if(!now)stopSound()}
  });
  controls.addEventListener('click',e=>{
    const b=e.target.closest('[data-action]');if(!b)return;
    const s=states[active],a=b.dataset.action;action=a;
    if(a.startsWith('note')){s.note=+a.slice(4);if(s.sound)tone(M.notes[s.note],350)}
    if(a==='release'){s.note=-1;stopSound()}
    if(a==='sound'){s.sound=!s.sound;if(!s.sound)stopSound();else if(active==='piano'&&s.note>=0)tone(M.notes[s.note],350);else if(active==='missao'&&M.alarm(s.x))tone(1000,250);if(active==='re')startBeeper()}
    if(a==='color')s.color=(s.color+1)%presets.length;
    if(a==='beam'){s.x=M.alarm(s.x)?1023:0;if($('exp-range'))$('exp-range').value=s.x;if(s.sound&&M.alarm(s.x))tone(1000,250);else stopSound()}
    if(a==='grip')s.grip=!s.grip;
    if(a==='reset'){cancelRoll();s.n=0;s.rolling=false}
    if(a==='roll'&&!s.rolling){
      if(reduced.matches){s.n=M.roll();paint();return}
      s.rolling=true;let k=0;const tick=()=>{if(active!=='dado')return;s.n=M.roll();paint();if(k<12){rollTimer=setTimeout(tick,60+k++*12)}else{s.rolling=false;rollTimer=0;paint()}};tick();return;
    }
    paint();
  });
  if('IntersectionObserver'in window){new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){if(active==='re')startBeeper()}else cancelBeep()}).observe($('sinal'))}
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelBeep();cancelRoll()}else if(active==='re')startBeeper();else paint()});
  addEventListener('pagehide',()=>{cancelBeep();cancelRoll();cancelAnimationFrame(servoFrame)});

  // Instrumentos em vista frontal, materiais e escala coerentes. Traços representam fluxo,
  // não cabeamento elétrico; as coordenadas são estáveis e apenas os estados mudam.
  function rr(x,y,w,h,r,fill,stroke){
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke()}
  }
  function grad(x,y,w,h,a,b){const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
  function circle(x,y,r,fill,stroke){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}}
  function txt(value,x,y,size=20,c='#c4d3ce',align='center'){ctx.font='500 '+size+'px monospace';ctx.fillStyle=c;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(value,x,y)}
  function wire(points,c='#668e83',w=3,dash=[]){ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
  function screw(x,y){circle(x,y,6,'#b3bfc0','#424e51');wire([[x-3,y+2],[x+3,y-2]],'#536267',1.5)}
  function chip(x,y,w,h,label){
    for(let i=0;i<5;i++){rr(x-9,y+9+i*(h-18)/4,14,5,1,'#aab6b7');rr(x+w-5,y+9+i*(h-18)/4,14,5,1,'#aab6b7')}
    rr(x,y,w,h,4,grad(x,y,w,h,'#36413d','#101719'),'#6b7a78');circle(x+10,y+10,3,'#a3b4aa');txt(label,x+w/2,y+h/2,17,'#b3c6bd');
  }
  function led(x,y,color,brightness=1,r=28){
    circle(x,y,r+6,'#172827','#5a6d66');const a=Math.max(0,Math.min(1,brightness));
    ctx.save();ctx.shadowBlur=a*34;ctx.shadowColor=color;circle(x,y,r,color);ctx.restore();
    circle(x,y,r,'rgba(7,17,18,'+(1-a)*.87+')');const g=ctx.createRadialGradient(x-r*.32,y-r*.43,1,x,y,r);g.addColorStop(0,'#ffffffa8');g.addColorStop(.35,'#ffffff18');g.addColorStop(1,'#00000057');circle(x,y,r,g,'#60726d');
  }
  function pot(x,y,reading){
    rr(x-54,y-53,108,106,11,grad(x-54,y-53,108,106,'#657575','#283a3b'),'#8fa09a');
    for(let i=0;i<3;i++)rr(x-28+28*i,y+51,7,16,1,'#aabfc1');
    circle(x,y,42,'#101c1e','#899d97');for(let i=0;i<24;i++){const a=i*Math.PI/12;wire([[x+38*Math.cos(a),y+38*Math.sin(a)],[x+43*Math.cos(a),y+43*Math.sin(a)]],'#8b9d95',2)}
    circle(x,y,33,grad(x-30,y-30,60,60,'#9ca7a1','#3d4f4d'),'#748a80');const a=(-225+270*reading/1023)*Math.PI/180;wire([[x,y],[x+25*Math.cos(a),y+25*Math.sin(a)]],'#132625',5);circle(x,y,4,'#203331');
  }
  function buzzer(x,y,on){
    circle(x,y,53,'#0a1012','#6c7c79');circle(x,y,43,grad(x-40,y-40,80,80,'#41504e','#142021'),'#6a7d77');circle(x,y,13,'#090d0e','#485a58');
    if(on){for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(x,y,61+i*10,-.5,.5);ctx.strokeStyle='#a4efbe';ctx.lineWidth=2;ctx.stroke()}}
  }
  function display(x,y,n){
    rr(x-61,y-85,122,170,8,grad(x-61,y-85,122,170,'#343a3d','#0b1315'),'#798784');
    const ls=[[x-33,y-61,x+33,y-61],[x+39,y-51,x+39,y-10],[x+39,y+10,x+39,y+51],[x-33,y+61,x+33,y+61],[x-39,y+10,x-39,y+51],[x-39,y-51,x-39,y-10],[x-33,y,x+33,y]];
    ls.forEach((c,j)=>{const lit=M.segments[n].includes('abcdefg'[j]);ctx.save();ctx.shadowColor='#ff6254';ctx.shadowBlur=lit?13:0;wire([[c[0],c[1]],[c[2],c[3]]],lit?'#ff6458':'#392b2a',10);ctx.restore()});
  }
  function base(){
    ctx.clearRect(0,0,700,360);ctx.fillStyle=grad(0,0,700,360,'#18282a','#0b1719');ctx.fillRect(0,0,700,360);
    ctx.save();ctx.shadowBlur=16;ctx.shadowColor='#000a';rr(18,22,664,316,15,'#1a2c2a','#45615c');ctx.restore();rr(26,30,648,300,12,grad(26,30,648,300,'#203b35','#102522'),'#44665d');
    ctx.fillStyle='#80bd9834';for(let y=49;y<315;y+=17){for(let x=50;x<650;x+=17)circle(x,y,1.3,'#80bd9828')}
    for(const [x,y] of [[43,48],[657,48],[43,312],[657,312]])screw(x,y);
    wire([[82,303],[612,303]],'#7aa492',2);wire([[82,57],[612,57]],'#c39565',2);txt('GND',84,318,13,'#8aa89d','left');txt('5V',84,45,13,'#cfa975','left');
  }
  function node(x,y,on){circle(x,y,5,on?'#b7f5c9':'#72908a','#203e36')}
  function draw(){
    if(!ctx||active==='semaforo')return;
    const s=states[active],v=get(active,s);base();
    const c='#8ccdb1',off='#53716a',hot='#aff9c4',a=active;
    if(a==='dimmer'||a==='pixel'){
      const vals=a==='pixel'?v.rgb:[v.pwm],on=vals.some(Boolean);
      wire([[155,230],[155,258],[303,258],[303,183]],c);node(303,183,true);chip(306,124,88,112,'UNO');
      pot(155,155,s.x);txt('A0',155,94,21);txt(String(s.x),155,270,23,hot);
      if(a==='pixel'){
        vals.forEach((n,i)=>{const cc=[colors[0],colors[1],colors[2]][i],y=143+i*37;wire([[400,y],[458,y],[484,173],[520,173]],n?cc:off,4);node(452,y,!!n)});
        led(555,173,'rgb('+vals.join(',')+')',on?Math.max(...vals)/255:0,46);txt('RGB',555,101,23);txt(vals.join(' / '),555,251,20,hot);
      }else{
        wire([[402,180],[474,180],[474,173],[510,173]],on?hot:off,5);node(402,180,on);led(556,173,'#ff594f',v.pwm/255,44);txt('D9 · PWM',556,100,21);txt(v.pwm+' / 255',556,251,25,hot);
        const q=v.pwm/255;let pts=[];for(let i=0;i<3;i++){let x=269+i*54;pts.push([x,289],[x,289-16*Math.sign(q)],[x+54*q,289-16*Math.sign(q)],[x+54*q,289],[x+54,289])}wire(pts,hot,2.5);
      }
    }else if(a==='piano'){
      for(let i=0;i<4;i++){const x=91+i*50,sel=s.note===i;rr(x,133,40,88,5,grad(x,133,40,88,sel?'#b8eec6':'#b3c4bc',sel?'#4a9674':'#637a72'),'#d4ded5');rr(x+5,141,30,sel?58:65,3,sel?'#71b58e':'#dce3dc');txt('D'+(i+2),x+20,118,17,sel?hot:'#c4d3ce');txt(notes[i],x+20,244,18,sel?hot:'#b0c6bf');wire([[x+20,221],[x+20,267],[310,267],[310,195]],sel?hot:off,sel?3:1.5)}
      chip(313,125,80,105,'UNO');wire([[400,174],[484,174]],v.hz?hot:off,4);buzzer(546,174,!!v.hz);txt('D8',546,100,21);txt(v.hz?v.hz+' Hz':'Silêncio',546,252,24,hot);
      const pts=Array.from({length:100},(_,i)=>[465+i*1.7,286+(v.hz?10*Math.sign(Math.sin(i*v.hz/850)):0)]);wire(pts,hot,2);
    }else if(a==='missao'){
      rr(71,130,86,64,8,grad(71,130,86,64,'#667978','#283a3e'),'#a2adab');circle(151,162,18,'#192424','#8da19b');circle(155,162,8,'#ed5e55','#ffd0b7');txt('FEIXE',111,112,18);
      wire([[159,162],[v.alarm?218:305,162]],v.alarm?'#a34546':'#fa7068',5);if(v.alarm){rr(218,114,28,97,4,grad(218,114,28,97,'#c6a98c','#605744'),'#e2c19a');txt('Bloqueio',232,237,18)}
      circle(321,162,35,'#b8976c','#e6d0a1');for(let i=0;i<6;i++){let y=141+i*8;wire([[303,y],[338,y]],'#69462d',3);if(i<5)wire([[i%2?303:338,y],[i%2?303:338,y+8]],'#69462d',3)}
      txt('LDR · A0',320,110,18);txt(''+s.x,321,220,25,hot);wire([[356,162],[395,162],[395,234],[488,234]],v.alarm?hot:off,3);led(547,130,'#ff4e46',+v.alarm,29);buzzer(548,242,v.alarm);txt('D9',477,130,19);txt('D8',469,240,19); 
    }else if(a==='dado'){
      rr(70,125,92,92,9,grad(70,125,92,92,'#9eada7','#405851'),'#b0bdb4');circle(116,171,33,s.rolling?'#6f9c83':'#303f3e','#aebeb5');circle(116,171,25,s.rolling?'#a9efc0':'#758a82');txt('D6',116,106,20);txt('Lançar',116,241,21);
      wire([[162,171],[220,171]],s.rolling?hot:off,3);chip(230,119,86,104,'UNO');chip(393,119,77,104,'BCD');
      for(let i=0;i<4;i++){const yes=(v.n>>i)&1,y=139+21*i;wire([[324,y],[383,y]],yes?hot:off,3);node(347,y,yes);txt(v.bits[3-i],351,y-10,13,yes?hot:'#9ab1a9')}
      wire([[479,171],[505,171]],s.n?hot:off,4);display(570,176,s.n);txt('DISPLAY',570,77,19);txt(v.bits+' · DCBA',349,270,20,hot);
    }else if(a==='re'){
      rr(75,118,125,100,9,grad(75,118,125,100,'#176e70','#0e4046'),'#75aca5');
      for(const x of [109,166]){circle(x,167,25,grad(x-25,142,50,50,'#d6dddd','#78888a'),'#e5eeee');circle(x,167,17,'#374d50','#789293');circle(x,167,10,'#233638')}
      txt('HC-SR04',137,101,19);const obs=241+251*s.x/400;
      for(let j=0;j<3;j++){const x=201+(obs-201)*(j+1)/4;ctx.beginPath();ctx.ellipse(x,165,7,20+j*5,0,-1.2,1.2);ctx.strokeStyle='#92d9c9';ctx.lineWidth=2;ctx.stroke()}
      rr(obs,99,25,135,5,grad(obs,99,25,135,'#a5aa9d','#5e6a64'),'#ccd2bc');txt(s.x+' cm',Math.min(472,Math.max(264,obs)),259,23,hot);
      [colors[1],colors[3],colors[0]].forEach((co,i)=>{const yy=116+i*64;led(591,yy,co,+(i===v.zone),21);txt('D'+(5+i),633,yy,17)});
      if(v.zone){for(let i=0;i<(v.zone===1?3:6);i++)rr(75+i*22,271,11,18,2,beep?hot:'#658779');txt('Bipe D8',217,281,16,beep?hot:'#aac2b8','left')}
    }else if(a==='garra'){
      rr(73,125,138,121,8,grad(73,125,138,121,'#267576','#0c4040'),'#8db9ac');for(const x of [86,197])for(const y of [137,234])screw(x,y);
      rr(96,143,92,90,9,grad(96,143,92,90,'#657878','#293a39'),'#9aaea7');circle(142,187,36,'#1a2829','#697e78');const jx=142+(s.x/1023-.5)*48;circle(jx,187,29,grad(jx-29,158,58,58,s.grip?'#739e83':'#536965','#172525'),'#85988f');txt('A0 · '+s.x,142,103,21);txt(s.grip?'D2 LOW':'D2 HIGH',142,266,19,hot);
      wire([[219,184],[312,184],[312,228],[405,228]],hot,3);chip(260,124,80,100,'UNO');
      rr(452,194,117,87,8,grad(452,194,117,87,'#4a727e','#203b48'),'#93b1ba');rr(443,220,135,22,4,'#537481','#8fa9af');circle(510,194,29,'#cbcfc5','#697d79');
      const angle=v.angle,p=(servoVisual-40)/100,spread=55-p*43;
      for(const sign of [-1,1]){const pivotX=510+sign*21,tipX=510+sign*spread;wire([[pivotX,189],[pivotX+sign*28,160],[tipX,129],[tipX,92],[tipX-sign*13,92]],'#172223',22);wire([[pivotX,189],[pivotX+sign*28,160],[tipX,129],[tipX,92],[tipX-sign*13,92]],grad(460,80,110,115,'#d6ded6','#607671'),14);circle(pivotX,189,8,'#b0c0b7','#596b61')}
      txt('D9 · '+angle+'°',510,75,20,hot);txt('Servo',510,259,18);
    }
  }
  activate('semaforo');
})(typeof window==='object'?window:globalThis);
