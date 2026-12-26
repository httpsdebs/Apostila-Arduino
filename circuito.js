// Redes equipotenciais por continuidade ideal. Uma fonte e um ramo resistivo.
const circuito=(()=>{
 const ports=['5V','GND','D9','R1','R2','A','K','S1','S2','a1','b1','c1','a2','b2','c2','f1','g1','h1','f2','g2','h2']
 const sample=[['D9','a1'],['b1','R1'],['R2','A'],['K','S1'],['S2','GND']]
 const valid=edges=>Array.isArray(edges)&&edges.length<=32&&edges.every(pair=>Array.isArray(pair)&&pair.length===2&&pair[0]!==pair[1]&&pair.every(x=>ports.includes(x)))
 function analyze(edges,r,closed,high){
  if(!valid(edges)||!Number.isFinite(r)||r<100||r>10000)return {message:'Use uma resistência de 100 a 10.000 Ω e terminais conhecidos.'}
  const nodes=new Map(ports.map(x=>[x,x]))
  function connect(a,b){
   const from=nodes.get(a),to=nodes.get(b)
   for(const [p,n] of nodes)if(n===from)nodes.set(p,to)
  }
  for(const line of ['abc','fgh'])for(const col of [1,2])for(const x of line)connect(line[0]+col,x+col)
  if(closed)connect('S1','S2')
  edges.forEach(([a,b])=>connect(a,b))
  const net=x=>nodes.get(x)
  const same=(x,y)=>net(x)===net(y)
  const power=x=>same(x,'5V')||(high&&same(x,'D9'))
  const ground=x=>same(x,'GND')
  const result=(message,ma=null)=>({message,ma,same})
  if(ground('5V')||ground('D9')||same('5V','D9'))return result('Conflito de alimentação. Isole D9, 5 V e GND entre si antes de ligar.')
  if(!edges.some(e=>e.includes('GND')))return result('Falta o retorno ao GND. Siga o caminho do cátodo até o terra.')
  if(same('A','K'))return result('LED desviado por um fio. Separe ânodo e cátodo em grupos diferentes.')
  if(power('A')&&ground('K'))return result('LED sem limitação de corrente. Intercale o resistor no caminho.')
  if(!high&&edges.some(e=>e.includes('D9')))return result('D9 em LOW. Desconecte fontes externas de D9 ou altere o nível.')
  const series=(a,k)=>[['R1','R2'],['R2','R1']].some(([u,v])=>
   power(u)&&same(v,a)&&ground(k)||power(a)&&same(k,u)&&ground(v))
  if(series('K','A')||power('K')&&ground('A'))return result('LED invertido. O ânodo A deve ficar do lado positivo.')
  if(series('A','K')){
   const ma=3000/r
   return result((ma>20?'Acima de 20 mA. Aumente a resistência. ':'')+'Ramo em série · '+ma.toFixed(2)+' mA · LED com queda fixa de 2 V.',ma)
  }
  return result('Caminho aberto ou fora do modelo. Confira os grupos da protoboard, o botão e o resistor em série.')
 }
 return {ports,valid,analyze,sample}
})()
if(typeof module!=='undefined')module.exports=circuito
