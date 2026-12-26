const sessionMode=new URLSearchParams(location.search).get('modo')
const temporary=['aula','visitante'].includes(sessionMode)
const sessionStore=(()=>{
 if(!temporary)try{return localStorage}catch{}
 const items=new Map()
 return {getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,String(v)),removeItem:k=>items.delete(k)}
})()
