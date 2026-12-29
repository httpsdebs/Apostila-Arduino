'use strict';
(() => {
  const section=document.getElementById('placa'),stage=section.querySelector('.explore-stage'),image=document.getElementById('board-frame');
  const range=document.getElementById('board-progress'),percent=document.getElementById('board-percent'),count=document.getElementById('board-count'),name=document.getElementById('board-name'),description=document.getElementById('board-description'),tabs=Array.from(section.querySelectorAll('[data-step]'));
  const partList=document.getElementById('board-parts'),annotations=document.getElementById('board-annotations'),model=document.getElementById('board-visual');
  const parts=BoardParts.items;
  let chosen=parts[0].id,annotationStep=-1;
  const currentParts=()=>parts.filter(p=>p.step===active);
  function selectPart(id){
    const part=parts.find(p=>p.id===id);if(!part||part.step!==active)return;
    chosen=id;name.textContent=part.title;description.textContent=part.desc;
    for(const el of partList.querySelectorAll('[data-part]'))el.setAttribute('aria-pressed',String(el.dataset.part===id));
    for(const el of annotations.querySelectorAll('[data-part]'))el.setAttribute('aria-pressed',String(el.dataset.part===id));
    placeMarkers(painted);
  }
  function placeMarkers(frame){
    if(!model||!annotations)return;
    const w=model.clientWidth,h=model.clientHeight;if(!w||!h)return;
    const imgWidth=image.clientWidth,imgHeight=image.clientHeight;
    const width=Math.min(imgWidth,imgHeight*880/704),height=width*704/880;
    const imgRect=image.getBoundingClientRect(),modelRect=model.getBoundingClientRect();
    const ox=imgRect.left-modelRect.left+(imgWidth-width)/2,oy=imgRect.top-modelRect.top+(imgHeight-height)/2;
    for(const part of currentParts()){
      const el=annotations.querySelector('[data-marker="'+part.id+'"]');if(!el)continue;
      const [u,v]=BoardParts.project(part,frame),x=ox+u*width,y=oy+v*height;
      // Mantém o ponto tocável dentro do palco (as linhas sempre terminam na peça).
      let dx=part.offset[0]*width/880,dy=part.offset[1]*width/880;
      const len=Math.hypot(dx,dy);if(len<35&&len>0){dx*=35/len;dy*=35/len}
      const bx=Math.max(23,Math.min(w-23,x+dx)),by=Math.max(23,Math.min(h-23,y+dy));
      const distance=Math.hypot(x-bx,y-by);
      const line=el.querySelector('.marker-line'),button=el.querySelector('button'),anchor=el.querySelector('.marker-anchor');
      line.style.left=bx+'px';line.style.top=by+'px';line.style.width=distance+'px';line.style.transform='rotate('+Math.atan2(y-by,x-bx)+'rad)';
      button.style.left=bx+'px';button.style.top=by+'px';anchor.style.left=x+'px';anchor.style.top=y+'px';el.classList.toggle('chosen',chosen===part.id);
    }
  }
  function updateParts(step){
    if(annotationStep===step)return;annotationStep=step;
    const batch=currentParts();chosen=batch[0].id;
    const chipNodes=[],markerNodes=[];
    batch.forEach((part,j)=>{
      const chip=document.createElement('button');chip.type='button';chip.className='part-chip';chip.dataset.part=part.id;chip.textContent=String(j+1)+' · '+part.short;chip.setAttribute('aria-label','Identificar '+part.title);chip.addEventListener('click',()=>selectPart(part.id));chipNodes.push(chip);
      const item=document.createElement('div');item.className='board-marker';item.dataset.marker=part.id;
      const line=document.createElement('span');line.className='marker-line';line.setAttribute('aria-hidden','true');
      const anchor=document.createElement('span');anchor.className='marker-anchor';anchor.setAttribute('aria-hidden','true');
      const button=document.createElement('button');button.type='button';button.dataset.part=part.id;button.className='marker-button';button.setAttribute('aria-label','Apontar '+part.title);button.textContent=String(j+1);button.title=part.title;button.addEventListener('click',()=>selectPart(part.id));
      item.append(line,anchor,button);markerNodes.push(item);
    });
    partList.replaceChildren(...chipNodes);annotations.replaceChildren(...markerNodes);selectPart(chosen);
  }
  if('ResizeObserver'in window)new ResizeObserver(()=>placeMarkers(painted)).observe(model);
  const points=[0,9,16,24],last=24;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),low=matchMedia('(max-height:630px), (max-height:700px) and (max-width:640px)');
  let intended=0,painted=0,active=-1,pending=0,request=0,near=false,preloading=false;
  const cache=new Map();
  const path=i=>'visual/explode-'+String(i).padStart(2,'0')+'.webp';
  const clamp=v=>Math.max(0,Math.min(last,Math.round(v)));
  function load(i){
    if(cache.has(i))return cache.get(i);
    const im=new Image();im.decoding='async';
    const promise=new Promise((res,rej)=>{im.onload=()=>res(im);im.onerror=()=>{cache.delete(i);rej(new Error('Não foi possível carregar quadro '+i))};});
    im.src=path(i);cache.set(i,promise);return promise;
  }
  function preloadAround(i){
    if(!near)return;
    for(const j of [i+1,i-1,i+2,i-2,i+3,i-3]) if(j>=0&&j<=last)load(j).catch(()=>{});
  }
  function update(i){
    i=clamp(i);intended=i;
    range.value=i;percent.value=Math.round(i/last*100)+'%';
    const step=i<5?0:i<12?1:i<20?2:3;
    if(step!==active){
      active=step;count.textContent=String(step+1).padStart(2,'0')+' / 04';updateParts(step);
      tabs.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===step)));
    }
    if(painted!==i){
      const ticket=++pending;
      load(i).then(()=>{if(ticket===pending&&intended===i){image.src=path(i);painted=i;placeMarkers(painted);}}).catch(()=>{});
    } else {pending++;placeMarkers(painted)}
    preloadAround(i);
  }
  function scrollMode(){return !reduced.matches&&!low.matches}
  function renderScroll(){
    request=0;
    if(!scrollMode())return;
    const span=section.offsetHeight-stage.offsetHeight;if(span<=0)return;
    const top=section.getBoundingClientRect().top;
    update(-top/span*last);
  }
  function schedule(){if(!request)request=requestAnimationFrame(renderScroll)}
  function jump(i){
    i=clamp(i);update(i);
    if(scrollMode()){
      const y=section.getBoundingClientRect().top+window.scrollY+(section.offsetHeight-stage.offsetHeight)*i/last;
      window.scrollTo({top:y,behavior:'instant'});
    }
  }
  tabs.forEach((b,k)=>b.addEventListener('click',()=>jump(points[k])));
  range.addEventListener('input',()=>jump(+range.value));
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',()=>{schedule();placeMarkers(painted)},{passive:true});
  reduced.addEventListener('change',()=>{if(scrollMode())schedule();else update(intended)});low.addEventListener('change',schedule);
  if('IntersectionObserver' in window){
    const obs=new IntersectionObserver(entries=>{near=entries.some(e=>e.isIntersecting);if(near&&!preloading){preloading=true;[0,4,9,16,24].forEach(j=>load(j).catch(()=>{}));preloadAround(intended)}},{rootMargin:'350px'});obs.observe(section);
  }else{near=true;preloadAround(0)}
  update(0);schedule();
  // Miniatura funcional do primeiro experimento; usa os mesmos tempos do motor existente.
  let phase=-1,playing=false,timer=null,deadline=0,left=0;
  const play=document.getElementById('signal-play'),step=document.getElementById('signal-step'),reset=document.getElementById('signal-reset'),state=document.getElementById('signal-state');
  const lamps=Array.from(document.querySelectorAll('[data-phase]')),codes=Array.from(document.querySelectorAll('[data-code]')),levels=Array.from(document.querySelectorAll('[data-level]'));
  const names=['Verde · D10','Amarelo · D9','Vermelho · D8'];
  const duration=i=>motor.duration([i,1500]);
  function paint(){
    lamps.forEach((l,i)=>l.classList.toggle('active',i===phase));codes.forEach((l,i)=>l.classList.toggle('active',i===phase));levels.forEach((l,i)=>l.value=i===phase?'HIGH':'LOW');
    play.textContent=playing?'Pausar':phase===-1?'Executar ciclo':'Continuar ciclo';
    state.textContent=phase===-1?'Pronto para testar':names[phase]+' · '+String(duration(phase)/1000).replace('.',',')+' s';
  }
  function clear(){if(timer!==null){clearTimeout(timer);timer=null}}
  function run(ms){
    clear();if(!playing||document.hidden)return;
    const time=ms>0?ms:duration(phase);deadline=performance.now()+time;
    timer=setTimeout(()=>{timer=null;if(!playing)return;phase=motor.next(phase);left=0;paint();run(0)},time);
  }
  play.addEventListener('click',()=>{
    if(playing){left=Math.max(0,deadline-performance.now());playing=false;clear()}
    else{if(phase===-1){phase=0;left=0}playing=true;run(left);left=0}
    paint();
  });
  step.addEventListener('click',()=>{playing=false;clear();left=0;phase=phase===-1?0:motor.next(phase);paint()});
  reset.addEventListener('click',()=>{playing=false;clear();phase=-1;left=0;paint()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){left=Math.max(0,deadline-performance.now());clear()}else if(!document.hidden&&playing){run(left);left=0}});
  document.addEventListener('experimentchange',e=>{if(e.detail!=='semaforo'&&playing){left=Math.max(0,deadline-performance.now());playing=false;clear();paint()}});
  addEventListener('pagehide',clear);paint();
})();
