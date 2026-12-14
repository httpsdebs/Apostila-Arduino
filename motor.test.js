const test = require('node:test')
const assert = require('node:assert/strict')
const m = require('./motor')
test('Semáforo volta ao verde e aceita 2 segundos apenas no amarelo',()=>{
  let phase=0
  for(const [pin,ms] of [[10,4000],[9,1500],[8,4000],[10,4000]]){
    assert.equal(10-phase,pin)
    assert.equal(m.duration([phase,1500]),ms)
    assert.equal(m.duration([phase,2000]),pin===9?2000:ms)
    phase=m.next(phase)
  }
  assert.deepEqual(m.fresh(0).values,[0,1500])
})
test('retoma ajuste, revisão e valores sem tocar em chk-',()=>{
  const store=new Map([['chk-semaforo-0','1']])
  const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
  const d=m.load(storage)
  d.lessons[0]={stage:2,tried:true,values:[1,2000]}
  d.errors.push(0)
  m.save(storage,d)
  assert.deepEqual(m.load(storage),d)
  assert.equal(store.get('chk-semaforo-0'),'1')
})
test('Piano e limites do alarme e da ré',()=>{
  assert.deepEqual(m.notes,[262,294,330,349])
  assert.deepEqual([499,500].map(m.alarm),[true,false])
  assert.deepEqual([20,21,50,51,400].map(m.zone),[2,1,1,0,0])
})
test('map inteiro, cátodo comum e botão da garra',()=>{
  assert.deepEqual([0,512,1023].map(m.pwm),[0,127,255])
  assert.deepEqual(m.rgb([255,100,0,512]),[127,50,0])
  assert.deepEqual([[0],[512],[1023],[1023,1]].map(m.angle),[40,90,140,40])
})
test('dado de 1 a 6 e display',()=>{
  assert.equal(m.roll(()=>0),1)
  assert.equal(m.roll(()=>.999),6)
  assert.deepEqual(m.segments.map(s=>s.length),[6,2,5,5,4,5,6])
})
