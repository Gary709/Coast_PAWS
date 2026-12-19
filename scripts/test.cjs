const fs=require('fs'),assert=require('assert/strict'),vm=require('vm')
const zones=require('../dist/zones.json')
const ctx={}
vm.runInNewContext(fs.readFileSync('dist/rules.js','utf8'),ctx)
const now=(n,t)=>ctx.statusAt(zones.find(z=>z.n.startsWith(n)),new Date(t))
for(const [n,t,k] of [
 ['Denhams','2026-12-19T09:00:00+11:00','R'],
 ['Denhams','2026-12-19T17:01:00+11:00','G'],
 ['Denhams','2026-10-15T12:00:00+11:00','G'],
 ['Callala Beach','2026-12-19T08:00:00+11:00','B'],
 ['Callala Beach','2026-12-19T16:00:00+11:00','G'],
 ['Callala Beach','2026-05-01T09:59:00+10:00','G'],
 ['Narrawallee Beach · BA8','2026-10-01T11:00:00+10:00','G'],
 ['Narrawallee Beach · BA8','2026-10-06T11:00:00+11:00','B'],
 ['Monument','2027-03-01T11:00:00+11:00','U']
])assert.equal(now(n,t),k,n+' '+t)
assert.equal(zones.filter(z=>z.s==='E'&&z.g).length,100)
assert.deepEqual(JSON.parse(vm.runInNewContext(fs.readFileSync('dist/data.js','utf8')+'JSON.stringify(zones)')),zones)
for(const z of zones){
 assert(z.p[0]<-34&&z.p[0]>-37&&z.p[1]>149&&z.p[1]<151)
 assert(z.d&&z.n&&'GRYBU'.includes(z.k))
}
console.log('Passed',zones.length,'records and 9 schedule cases')
console.log(zones.reduce((o,x)=>(o[x.s]=(o[x.s]||0)+1,o),{}))

const review=zones.filter(z=>z.reviewed)
assert.equal(review.length,55)
assert.equal(review.filter(z=>z.k==='R').length,23)
assert.equal(review.filter(z=>z.conditional).length,25)
assert.equal(review.filter(z=>z.k==='U').length,7)
assert.equal(review.filter(z=>z.g).length,54)
function path(points){
 if(typeof points[0][0]==='number'){
  assert(points.length>=2)
  for(const [y,x] of points)assert(y<-34&&y>-37&&x>149&&x<151)
 }else points.forEach(path)
}
zones.filter(z=>z.g).forEach(z=>path(z.g[1]))
const split=n=>zones.filter(z=>z.n.startsWith(n)&&z.g)
assert.equal(split('Narrawallee Beach').map(z=>z.k).join(''),'RYBR')
assert.equal(split('Callala Beach').length,3)
assert.equal(split('Callala Beach')[0].g[1].length,2)
const roads=vm.runInNewContext(fs.readFileSync('dist/streets.js','utf8')+'streetData')
assert(roads.some(r=>r[0]==='Matron Porter Drive'))
assert(roads.some(r=>r[0]==='Parkes Crescent'))
console.log('Reviewed',review.length,'locations.',zones.filter(z=>z.g).length,'geometries and',roads.length,'road sections.')
