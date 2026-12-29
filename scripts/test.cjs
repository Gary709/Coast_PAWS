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
 assert(z.p[0]<-32.7&&z.p[0]>-37.51&&z.p[1]>149&&z.p[1]<152.2)
 assert(z.d&&z.n&&'GRYBUD'.includes(z.k))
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
  for(const [y,x] of points)assert(y<-32.7&&y>-37.51&&x>149&&x<152.2)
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

const north=zones.filter(z=>z.region)
assert(north.every(z=>z.g&&z.url.startsWith('https://')))
assert.equal(zones.length-north.length,328)
assert(roads.some(r=>r[0]==='James Paterson Street'))
for(const [n,t,k] of [
 ['Birubi Beach','2026-12-23T09:00:00+11:00','B'],
 ['Birubi Beach','2026-12-23T17:00:00+11:00','G'],
 ['Birubi Beach','2027-05-01T11:00:00+10:00','G'],
 ['Greenhills','2026-12-23T15:30:00+11:00','R'],
 ['Greenhills','2026-06-23T15:30:00+10:00','G'],
 ['Mona Vale Beach · south','2026-12-23T05:30:00+11:00','G'],
 ['Mona Vale Beach · south','2027-10-14T07:00:00+11:00','U'],
 ['Mona Vale Beach · south','2027-07-01T19:00:00+10:00','R'],
 ['Coalcliff','2026-09-19T17:00:00+10:00','U'],
 ['Coalcliff','2026-12-19T17:00:00+11:00','R'],
 ['Coalcliff','2026-06-19T17:00:00+10:00','B'],
 ['Werri Beach','2026-12-19T17:00:00+11:00','U']
])assert.equal(now(n,t),k,n+' '+t)
console.log('North extension:',north.length,'records and 12 additional schedule cases')
assert.equal(north.length,277)
assert.equal(north.filter(z=>z.k==='U').length,21)
assert.equal(zones.filter(z=>z.k==='U').length,31)
const checked=north.filter(z=>z.checked==='28 Dec 2026'&&!z.ccSite)
assert.equal(checked.filter(z=>z.k==='R').length,10)
const reviewed=north.filter(z=>z.ccSite)
assert.equal(reviewed.length,42)
assert.equal(new Set(reviewed.map(z=>z.ccSite)).size,22)
assert.equal(new Set(reviewed.map(z=>z.oldKey).filter(Boolean)).size,22)
assert.equal(reviewed.filter(z=>z.k==='R'&&z.defaultBan).length,27)
assert.equal(reviewed.filter(z=>z.k==='G').length,12)
assert.deepEqual(reviewed.filter(z=>z.k==='U').map(z=>z.ccSite).sort(),
 ['Ettalong Beach','Putty Beach · Killcare','Wamberal Beach'].sort())
for(const z of reviewed){
 assert(z.url.includes('centralcoast.nsw.gov.au')&&z.method.includes('Estimated'))
 const [ring,points]=z.g
 assert(points.length>1)
 for(const [lat,lng] of [z.p,...points])assert(lat>-33.57&&lat<-33.25&&lng>151.26&&lng<151.58,z.n)
 if(ring)assert.deepEqual(points[0],points[points.length-1],z.n)
 if(z.k==='G')assert(ring&&z.landmarks.length&&(z.siteRef||z.more),z.n)
}
assert.equal(checked.filter(z=>z.region==='Kiama'&&z.k==='R').length,7)
assert.equal(new Set(north.map(z=>z.region)).size,8)
assert.equal(north.filter(z=>z.group==='north-birubi').map(z=>z.k).join(''),'RUBUY')
assert.equal(north.find(z=>z.n.includes('First to Second Creek')).k,'U')
assert(north.filter(z=>z.k==='Y').every(z=>z.rule))
assert(roads.length>=14078)
const outline=vm.runInNewContext(fs.readFileSync('dist/water.js','utf8')+';northernLand')
assert(outline.some(([lat,lon])=>Math.abs(lat+32.784)<0.002&&Math.abs(lon-152.075)<0.003))
const sydney=zones.filter(z=>z.sydney),botany=zones.filter(z=>z.botany)
assert.equal(sydney.length,146)
assert.equal(botany.length,25)
assert(botany.every(z=>z.sydney&&z.a.includes('Botany Bay')&&z.p[0]<-33.94&&z.p[0]>-34.02&&z.p[1]>151.13&&z.p[1]<151.25))
assert.deepEqual(botany.filter(z=>z.k==='G').map(z=>z.n),['Kyeemagh Dog Beach · Gates 60–61','Silver Beach · groynes 3–4'])
assert.equal(botany.filter(z=>z.k==='U').length,1)
assert.equal(botany.filter(z=>z.k==='B').length,2)
assert.equal(botany.filter(z=>z.k==='R').length,20)
assert(botany.find(z=>z.n.startsWith('Kyeemagh Dog')).p[1]<151.17)
assert(botany.find(z=>z.n.startsWith('Yarra')).p[0]>-33.98)
assert.equal(sydney.find(z=>z.n.startsWith('Tingira')).p[0]<-33.87,true)
for(const [n,t,k] of [
 ['Sirius Cove','2026-12-23T12:00:00+11:00','G'],
 ['Sirius Cove','2026-12-25T12:00:00+11:00','R'],
 ['Sirius Cove','2027-04-26T12:00:00+10:00','R'],
 ['McCarrs','2027-01-26T10:00:00+11:00','B'],
 ['McCarrs','2027-01-27T10:00:00+11:00','G'],
 ['Horderns','2026-12-23T09:00:00+11:00','B'],
 ['Horderns','2026-12-25T07:30:00+11:00','R'],
 ['Dumaresq','2026-12-23T15:30:00+11:00','G'],
 ['Dumaresq','2026-12-23T10:30:00+11:00','B'],
 ['Clifton Gardens · east','2026-12-23T16:30:00+11:00','R'],
 ['McCarrs','2028-12-25T10:00:00+11:00','U']
])assert.equal(now(n,t),k,n+' '+t)
const app=fs.readFileSync('dist/app.js','utf8')
const inRegion=vm.runInNewContext(app.slice(app.indexOf('function inRegion'),app.indexOf('function overview'))+';(r,z)=>{region=r;return inRegion(z)}')
for(const [r,total] of [[0,605],[1,328],[4,146]])assert.equal(zones.filter(z=>inRegion(r,z)).length,total)
console.log('Sydney and Botany Bay: region filters, access classes and 11 additional time cases passed')

const reviewed25=sydney.filter(z=>z.review25)
assert.equal(reviewed25.length,25)
assert(sydney.every(z=>z.region==='Greater Sydney'))
assert.equal(reviewed25.filter(z=>z.k==='R').length,19)
assert.equal(reviewed25.filter(z=>z.k==='U').length,3)
assert.equal(reviewed25.filter(z=>z.oldKey).length,4)
assert.equal(reviewed25.find(z=>z.n==='Boat Harbour Beach').k,'D')
assert.equal(reviewed25.find(z=>z.n==='Hayes Street Beach').k,'G')
const menu=vm.runInNewContext(app.split('\n')[0]+';regions',{zones})
assert.equal(menu.filter(x=>x==='Greater Sydney').length,1)
assert(!menu.some(x=>['Botany Bay','Sydney','Mosman','Randwick','Sutherland','Woollahra','Northern Beaches','Bayside','North Sydney','Waverley'].includes(x)))
assert.deepEqual(sydney.filter(z=>[z.n,z.a,z.d].join(' ').toLowerCase().includes('botany bay')),botany)
console.log('Greater Sydney menu, Botany Bay search and all 25 review records passed')

const notices=zones.flatMap(z=>z.changes||[])
assert.equal(notices.length,7)
assert.equal(new Set(notices.map(c=>c.id)).size,notices.length)
for(const c of notices){
 assert(c.date&&c.before&&c.after&&c.before!==c.after)
 for(const url of [c.source,c.archive].filter(Boolean))assert.equal(new URL(url).protocol,'https:')
}
const kutti=zones.find(z=>z.n==='Kutti Beach')
const noticeScript=fs.readFileSync('dist/changes.js','utf8')
const storage=new Map()
function restart(){
 const context={esc:t=>t,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}}
 vm.runInNewContext(noticeScript,context)
 return context
}
const launched=restart()
assert.equal(launched.unread(kutti),1)
assert.match(launched.changeHistory(kutti),/Late November 2025.*allowed on lead.*No dogs at any time/)
launched.markRead(kutti)
assert.equal(restart().unread(kutti),0)
assert.equal(restart().unread({changes:[...kutti.changes,{id:'later'}]}),1)
assert.match(restart().changeHistory(kutti),/Late November 2025/)
const trial=zones.find(z=>z.rule==='mona')
assert.match(launched.changeHistory(trial,new Date('2027-10-13T12:59:00Z')),/>Now</)
assert.match(launched.changeHistory(trial,new Date('2027-10-13T13:00:00Z')),/Review date passed/)
const denied={esc:t=>t}
vm.runInNewContext(noticeScript,denied)
denied.markRead(kutti)
assert.equal(denied.unread(kutti),0)
console.log('Rule history, offline read state, new notice detection and Sydney expiry passed')

// Kyeemagh: Council publishes one locator. Its point must fall inside
// the estimated beach, and each neighbouring section must meet the ring.
const km=botany.filter(z=>z.group==='syd-km')
const [kind,ring]=km.find(z=>z.k==='G').g
assert.equal(kind,1)
assert.deepEqual(ring[0],ring.at(-1))
const inSand=([y,x])=>ring.slice(1).reduce((inside,[b,v],i)=>{
 const [a,u]=ring[i]
 return (a>y)!==(b>y)&&x<u+(v-u)*(y-a)/(b-a)?!inside:inside
},false)
assert(inSand([-33.9495982,151.1672116]))
for(const z of km.filter(z=>z.k!=='G')){
 const pts=z.g[1]
 const end=z.k==='B'?pts.at(-1):pts[0]
 assert(ring.some(([y,x])=>end[0]===y&&end[1]===x))
 assert(!inSand(z.k==='B'?pts[0]:pts[1]))
}
assert(km.find(z=>z.n.includes('south of Gate 60')).g[1].every((p,i,a)=>!i||p[1]<a[i-1][1]))
console.log('Kyeemagh locator, both gate paths and adjoining restrictions passed')

const south=zones.filter(z=>z.s==='BV')
assert.equal(south.length,82)
assert(south.every(z=>z.g&&z.url.startsWith('https://')&&z.p[0]<-36.36))
assert(south.some(z=>z.p[0]<-37.48))
assert(roads.some(r=>r[0]==='Aslings Beach Road'))
for(const t of ['2026-12-01T10:00','2027-04-30T15:59','2027-04-30T16:00','2027-05-01T12:00']){
 const z=south.find(z=>z.rule==='barBeach')
 assert.equal(ctx.statusAt(z,new Date(t+(t.includes('12-01')?'+11:00':'+10:00'))),t.endsWith('10:00')||t.endsWith('15:59')?'R':'G')
}
