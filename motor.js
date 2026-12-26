const motor = (() => {
  const key = 'arduino-v8-trilha-1'
  const initial = [[0,1500],[-1],[1023],[0],[255,0,0,1023,0],[0],[80],[512,0]]
  function fresh(i) {
    return {stage:0, values:initial[i].slice(), tried:false}
  }
  const bounds = [
    [[0,2],[1500,2000]], [[-1,3]], [[0,1023]], [[0,1023]],
    [[0,255],[0,255],[0,255],[0,1023],[0,6]], [[0,6],[0,7]], [[0,400]], [[0,1023],[0,1]]
  ]
  function valid(data) {
    const index=x=>Number.isInteger(x)&&x>=0&&x<8
    return index(data?.current)&&Array.isArray(data.errors)&&data.errors.every(index)
      &&Array.isArray(data.lessons)&&data.lessons.length===8&&data.lessons.every((l,i)=>
        Number.isInteger(l?.stage)&&l.stage>=0&&l.stage<=3&&typeof l.tried==='boolean'
        &&Array.isArray(l.values)&&(l.values.length===bounds[i].length||i===5&&l.values.length===1)
        &&l.values.every((x,j)=>{
          const [lo,hi]=bounds[i][j]
          return Number.isInteger(x)&&x>=lo&&x<=hi&&(i!==0||!j||x===lo||x===hi)
        }))
  }
  function load(storage) {
    try {
      const data = JSON.parse(storage.getItem(key))
      if(valid(data)) return data
    } catch {}
    return {lessons:initial.map((_,i)=>fresh(i)), errors:[], current:0}
  }
  function save(storage,data) {
    try { storage.setItem(key, JSON.stringify(data)); return true }
    catch { return false }
  }
  const duration = ([phase,yellow]) => [4000,yellow,4000][phase]
  const next = phase => (phase+1)%3
  const pwm = x => Math.floor(x*255/1023)
  const rgb = v => v.slice(0,3).map(x=>Math.floor(x*v[3]/1023))
  const angle = ([x,button]) => button ? 40 : 40+Math.floor(x*100/1023)
  const alarm = x => x<500
  const zone = x => x>50 ? 0 : x>20 ? 1 : 2
  const notes = [262,294,330,349]
  const segments = ['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg']
  const roll = (random=Math.random)=>1+Math.floor(random()*6)
  return {valid,load,save,fresh,duration,next,pwm,rgb,angle,alarm,zone,notes,segments,roll}
})()
if(typeof module !== 'undefined') module.exports=motor
