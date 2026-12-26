if('serviceWorker' in navigator && window.isSecureContext){
 const show=(text,action)=>{
  let box=document.getElementById('notice')
  if(!box){
   box=document.createElement('aside')
   box.id='notice'
   box.setAttribute('role','status')
   document.body.append(box)
  }
  box.textContent=text+' '
  const button=document.createElement('button')
  button.textContent=action?'Atualizar':'Fechar'
  button.onclick=action||(()=>box.remove())
  box.append(button)
 }
 const offline=()=>show('Sem conexão. Use os conteúdos já baixados.')
 window.addEventListener('offline',offline)
 if(!navigator.onLine)offline()
 navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(reg=>{
  let refresh=false
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refresh)location.reload()})
  const update=worker=>show('Há uma versão nova. Salve o trabalho antes de atualizar.',()=>{
   refresh=true
   worker.postMessage('activate')
  })
  if(reg.waiting)update(reg.waiting)
  reg.onupdatefound=()=>{
   const worker=reg.installing
   worker.onstatechange=()=>{
    if(worker.state==='installed'&&navigator.serviceWorker.controller)update(worker)
   }
  }
  const button=document.getElementById('offline')
  if(button)button.onclick=async()=>{
   try{
    const {active}=await navigator.serviceWorker.ready
    const channel=new MessageChannel()
    channel.port1.onmessage=e=>show(e.data?'Apostila e atividades disponíveis offline.':'Falha no download. Tente com conexão.')
    active.postMessage('download',[channel.port2])
   }catch{show('Não foi possível preparar o acesso offline.')}
  }
 }).catch(()=>show('A instalação offline está indisponível neste navegador.'))
}
