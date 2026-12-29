const assert=require('node:assert/strict'),{items,project}=require('../board-parts.js');
assert.equal(items.length,12);
assert.equal(new Set(items.map(x=>x.id)).size,12);
for(const item of items){for(let i=0;i<=24;i++){const [x,y]=project(item,i);assert.ok(x>0&&x<1&&y>0&&y<1,item.id+' '+i);assert.equal(project(item,i)[0],project(item,0)[0]);if(i)assert.ok(y<=project(item,i-1)[1]+1e-9)}}
const chip=items.find(p=>p.id==='chip'),[x,y]=project(chip,24);assert.ok(Math.abs(x*880-461)<2&&Math.abs(y*704-118)<2);
console.log('12 componentes × 25 quadros — posição, limites e continuidade verificados.');
