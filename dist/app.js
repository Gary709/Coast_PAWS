const $=id=>document.getElementById(id), regions=['NSW Coast','South Coast','Eurobodalla','Shoalhaven','Greater Sydney',...new Set(zones.filter(z=>z.region&&!z.sydney).map(z=>z.region))]
const glyphs={
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 loc:'M3 11 21 3l-8 18-2-8z',
 home:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 waves:'M2 8q2 3 5 0t5 0 5 0 5 0M2 15q2 3 5 0t5 0 5 0 5 0',
 heart:'M12 21 4 13C-3 6 7-1 12 7c5-8 15-1 8 6Z',
 right:'m9 5 7 7-7 7',back:'m15 5-7 7 7 7',down:'m6 9 6 6 6-6',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6M12 7v.4',
 hideSheet:'M6 6l12 12M18 6 6 18',
 restore:'M3 6h1m4 0h13M3 12h1m4 0h13M3 18h1m4 0h13',
 arrow:'M6 18 18 6M6 6h12v12',
 updates:'M3 5v5h5M3 10a9 9 0 1 1 2 8M12 7v5l3 2'
}
const icon=(id,fill=false)=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="'+(fill?'currentColor':'none')+'" d="'+glyphs[id]+'"/></svg>'
const labels={G:'Off-leash',Y:'Timed',B:'On-leash',R:'No dogs',D:'Private park',U:'Unverified'}, colors={G:'#009c63',Y:'#ffb000',B:'#1676dc',R:'#e43645',D:'#8058bc',U:'#757e89'}
for(const id of ['loc','home','minus','plus','info','hideSheet','mapSearch']){
 $(id).innerHTML=icon(id==='mapSearch'?'search':id)
}
$('restore').firstElementChild.outerHTML=icon('restore')
$('back').innerHTML=icon('back')+'Beaches'
$('q').insertAdjacentHTML('beforebegin',icon('search'))
const council='https://www.shoalhaven.nsw.gov.au/Community-and-culture/Sports-and-leisure/Dog-off-leash-and-prohibited-areas'
const sources={E:'https://www.esc.nsw.gov.au/residents/pets/dog-friendly-beaches-and-areas',S:'https://doc.shoalhaven.nsw.gov.au/LinkGeneratorAPI/record/8901006/preview_latest_final_version_pdf',P:'https://parksaustralia.gov.au/news/booderee-national-park-vertebrate-pest-1080-and-canid-pest-ejector-cpe-program/',N:'https://www.nationalparks.nsw.gov.au/visit-a-park/parks/jervis-bay-national-park/visitor-info',M:'https://www.shoalhaven.nsw.gov.au/News-and-feedback/News-and-media/News/Hooded-Dotterel-protection-prompts-dog-restrictions-at-Monument-Beach',C:council,U:council}
sources.EU=sources.E
sources.C='https://doc.shoalhaven.nsw.gov.au/displaydoc.aspx?record=POL23/69#page=5'
for(const [id,slug] of Object.entries({EC:'cullendulla-creek-nature-reserve',AA:'murramarang-aboriginal-area',CI:'comerong-island-nature-reserve',NC:'narrawallee-creek-nature-reserve',CN:'conjola-national-park'}))sources[id]='https://www.nationalparks.nsw.gov.au/visit-a-park/parks/'+slug+'/visitor-info'
sources.D='https://www.defence.gov.au/sites/default/files/2022-12/beecroft-brochure.pdf#page=4'
for(const [code,park] of Object.entries({T:'murramarang',ET:'murramarang',EA:'eurobodalla',F:'meroo'}))sources[code]='https://www.nationalparks.nsw.gov.au/visit-a-park/parks/'+park+'-national-park/visitor-info'
const effective=z=>z.s==='M'?statusAt(z):z.k
const label=z=>z.defaultBan?'No dogs · default rule':z.ccSite&&z.k==='G'?'Off-leash · signed area':z.conditional?(z.sydney?'Lead where permitted':'On-leash if public'):labels[effective(z)]
const [hash,style]=location.hash.slice(1).split('-')
const m=L.map('map',{zoomControl:false,attributionControl:false,preferCanvas:true,minZoom:7,maxZoom:19,zoomSnap:.25}).setView([-35.832,150.19],14)
m.createPane('baseLocal').style.zIndex=250
const baseRenderer=L.canvas({pane:'baseLocal'})
function loadLocalMap(){
 const local={renderer:baseRenderer,interactive:false}
 L.polygon(northernLand,{...local,color:'#79b4aa',weight:1.4,fillColor:'#eff2dc',fillOpacity:1}).addTo(m)
 L.polygon(harbourWater,{...local,color:'#79b4aa',weight:1,fillColor:'#acddeb',fillOpacity:1}).addTo(m)
 L.polygon(land,{...local,color:'#79b4aa',weight:1.4,fillColor:'#eff2dc',fillOpacity:1}).addTo(m)
 L.polygon(water,{...local,stroke:false,fillColor:'#acddeb',fillOpacity:1}).addTo(m)
 L.polyline(shore,{...local,color:'#679e97',weight:1.1}).addTo(m)
}

L.DomEvent.disableClickPropagation($('bases'))
const layer=L.layerGroup().addTo(m),names=L.layerGroup().addTo(m)
const towns=[['Merimbula',-36.888,149.91],['Eden',-37.064,149.905],['Bermagui',-36.426,150.075],['Tathra',-36.729,149.982],['Pambula',-36.931,149.874],['Wonboyn',-37.25,149.915],['Bega',-36.675,149.842],['Nowra',-34.875,150.6],['Jervis Bay',-35.065,150.735],['Ulladulla',-35.36,150.46],['Batemans Bay',-35.71,150.175],['Tomakin',-35.826,150.19],['Moruya',-35.91,150.08],['Narooma',-36.22,150.12],['Huskisson',-35.039,150.67],['Vincentia',-35.07,150.674],['Broulee',-35.85,150.173],['Bendalong',-35.25,150.53],['Malua Bay',-35.79,150.226],['Kianga',-36.19,150.13],['Tuross Head',-36.055,150.13]]
towns.unshift(['Anna Bay',-32.777,152.084],['Newcastle',-32.928,151.779],['Sydney',-33.87,151.21],['Gosford',-33.426,151.34],['Wollongong',-34.425,150.891],['Kiama',-34.671,150.854],['Cronulla',-34.055,151.15],['Manly',-33.797,151.285],['Mona Vale',-33.677,151.305],['Terrigal',-33.449,151.443],['Redhead',-33.012,151.711],['Stockton',-32.913,151.785],['Budgewoi',-33.237,151.56])
towns.push(['Botany Bay',-33.979,151.189],['Kurnell',-34.014,151.21],['La Perouse',-33.986,151.236],['Kyeemagh',-33.948,151.161],['Brighton-Le-Sands',-33.96,151.148],['Ramsgate',-33.984,151.14],['Rose Bay',-33.875,151.266],['Mosman',-33.83,151.245],['Bayview',-33.657,151.288])
let changedOnly=false,region=0,filter='',saved=false,selected=null,gps,favs=[],visible=[]
try{favs=JSON.parse(localStorage.coastFavs||'[]')}catch{}
const dot=k=>'<i style="--c:'+colors[k]+'"></i>',area=z=>z.s==='BV'?'Sapphire Coast':z.region||regions[z.s.startsWith('E')?2:3]
const key=z=>z.n+'|'+z.p
const byGroup=new Map(),byPoint=new Map()
for(const z of zones){
 for(const [index,k] of [[byPoint,String(z.p)],[byGroup,z.group]]){
  if(!k)continue
  if(!index.has(k))index.set(k,[])
  index.get(k).push(z)
 }
}
const group=z=>z.group?byGroup.get(z.group):byPoint.get(String(z.p))
const mixedZones=new Set(zones.filter(z=>new Set(group(z).map(v=>v.k)).size>1))
const normalize=t=>t.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
// Keep the overview labels first. More local names appear as the map zooms in.
const placeKeys=new Map()
const compactName=t=>normalize(t).replaceAll(' ','')
const localLabels=[]
for(const [name,y,x,minZoom=7] of [...towns,...coastalPlaces]){
 const key=compactName(name),first=placeKeys.get(key)
 if(first&&m.distance(first.point,[y,x])<8000)continue
 const place={name,point:[y,x],minZoom}
 if(!first)placeKeys.set(key,place)
 localLabels.push(place)
}
for(const [key,place] of [...placeKeys]){
 if(key.endsWith('beach')&&key.length>7&&!placeKeys.has(key.slice(0,-5)))placeKeys.set(key.slice(0,-5),place)
}
for(const [alias,name] of Object.entries({northentrance:'theentrancenorth',entrance:'theentrance',copa:'copacabana'})){
 if(placeKeys.has(name))placeKeys.set(alias,placeKeys.get(name))
}
const broadPlaces=new Set(['sapphirecoast','farsouthcoast','sydney','greatersydney','centralcoast','botanybay','jervisbay','southcoast','eurobodalla','shoalhaven','portstephens','lakemacquarie'])
let activePlace=null,placeDistances=null
function findPlace(words){
 const key=words.join('').replace(/nsw$/,'')
 const place=placeKeys.get(key)
 if(!place||broadPlaces.has(key))return null
 return place
}
function distanceLabel(z){
 const d=activePlace?placeDistances.get(z):gps?.getLatLng().distanceTo(z.p)
 if(d==null)return ''
 return (d<1000?Math.round(d/10)*10+' m':(d/1000).toFixed(1)+' km')
}
// Rank word prefixes before substrings. Permit one typo in longer input.
function matchScore(query,key,words){
 if(query===key)return 0
 if(key.startsWith(query))return 1
 if(words.some(w=>w.startsWith(query)))return 2
 if(key.includes(query))return 3
 if(query.length<5||key.length<query.length-1)return 9
 let i=0
 while(query[i]===key[i]&&i<query.length)i++
 const tail=query.slice(i+1)
 return key.startsWith(tail,i)||key.startsWith(tail,i+1)||key.startsWith(query.slice(i),i+1)||
  (query[i]===key[i+1]&&query[i+1]===key[i]&&key.startsWith(query.slice(i+2),i+2))?4:9
}
let options=[],beachChoice=null,recent=[]
function hideOptions(){
 $('options').hidden=true
 $('q').setAttribute('aria-expanded','false')
}
function suggest(){
 const input=$('q'),term=compactName(input.value)
 if(!term&&recent.length&&document.activeElement===input){
  options=recent
  return renderOptions(true)
 }
 if(term.length<2||document.activeElement!==input)return hideOptions()
 const hits=[]
 for(const item of directory){
  const score=matchScore(term,item.key,item.words)
  if(score<9)hits.push({item,score})
 }
 hits.sort((a,b)=>a.score-b.score||a.item.priority-b.item.priority||a.item.name.length-b.item.name.length)
 const places=hits.filter(h=>!h.item.zone),beaches=hits.filter(h=>h.item.zone)
 const top=[...places.slice(0,3),...beaches.slice(0,2)]
 options=[...new Set([...top,...hits])].slice(0,5).sort((a,b)=>a.score-b.score||a.item.priority-b.item.priority).map(v=>v.item)
 if(!options.length||broadPlaces.has(term))return hideOptions()
 renderOptions(false)
}
function renderOptions(history){
 $('options').innerHTML=(history?'<div class="bar"><small>Recent searches</small><button id="clearRecent" onclick="recent=[];hideOptions()">Clear</button></div>':'')+options.map((v,i)=>'<button type="button" onclick="pickOption('+i+')">'+icon(v.zone?'waves':'pin')+'<span>'+esc(v.name)+'</span><small>'+esc(v.zone?area(v.zone):'Place')+'</small></button>').join('')
 $('options').hidden=false
 $('options').scrollTop=0
 $('q').setAttribute('aria-expanded','true')
}
function pickOption(i){
 const item=options[i]
 beachChoice=item?.zone||null
 if(!item)return
 recent=[item,...recent.filter(v=>v!==item)].slice(0,3)
 hideOptions()
 $('q').blur()
 $('q').value=item.name
 changedOnly=false
 browse()
 if(item.zone&&visible.includes(item.zone))show(item.zone)
 else fitResults()
}
$('options').addEventListener('pointerdown',e=>e.preventDefault())
document.addEventListener('click',e=>{if(!e.target.closest('#options,#q,#mapSearch'))hideOptions()})

const searchIndex=new Map(zones.map(z=>{
 const name=normalize(z.n)
 return [z,{name,terms:[name,name.replaceAll(' ',''),normalize([z.a,area(z),!z.region?'South Coast':'',label(z)].join(' ')),normalize(z.d)].join(' ')}]
}))
const directory=[]
const indexed=new Set()
function indexItem(name,priority,zone){
 const key=compactName(name),id=key+'|'+(zone?area(zone):'')
 if(indexed.has(id))return
 indexed.add(id)
 directory.push({key,name,priority,zone,words:normalize(name).split(' ')})
}
for(const place of placeKeys.values())indexItem(place.name,place.minZoom<12?0:2)
for(const name of ['Far South Coast','South Coast','Central Coast','Sapphire Coast','Greater Sydney'])indexItem(name,0)
for(const z of zones)if(!/^(on leash access|national park boundary|shorebird nesting area)$/i.test(z.n))indexItem(z.n.split(' · ')[0],1,z)
// Only explicit filters affect map coverage. Neither the list nor a detail
// selection owns the set of map layers.
const mapOrder=[...zones].sort((a,b)=>'UDBGYR'.indexOf(a.k)-'UDBGYR'.indexOf(b.k))
let mapped=mapOrder,mapKey='',paintedBounds,paintedZoom
function updateMapScope(){
 const detail=$('sheet').classList.contains('detail')
 const next=detail?'all':[filter,changedOnly,saved?JSON.stringify(favs):'*'].join('|')
 if(next===mapKey)return
 mapKey=next
 mapped=detail?mapOrder:mapOrder.filter(z=>(!filter||filter===effective(z))&&(!saved||favs.includes(key(z)))&&(!changedOnly||z.changes?.length))
 paintedBounds=null
 draw()
}

favs=favs.map(k=>{const z=zones.find(v=>v.oldKey===k);return z?key(z):k})
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function drawNames(){
 const bounds=m.getBounds(),baseWidth=$('bases').offsetWidth
 names.clearLayers()
 const taken=[],usedNames=new Set()
 function stamp(n,p,town){
  if(usedNames.has(n)||!bounds.contains(p))return
  const pt=m.latLngToContainerPoint(p)
  if((pt.x>m.getSize().x-140&&pt.y<185&&n.length>8)||pt.x>m.getSize().x-73||pt.y<55||pt.y>m.getSize().y-34)return
  if(pt.y>m.getSize().y-95&&pt.x<baseWidth+22)return
  if(taken.some(t=>Math.abs(pt.y-t.y)<25&&Math.abs(pt.x-t.x)<145))return
  taken.push(pt);usedNames.add(n)
  L.marker(p,{interactive:false,keyboard:false,icon:L.divIcon({className:'label '+(town?'town':''),html:esc(n),iconAnchor:n.startsWith('Gate ')?[10,23]:town?[35,22]:[Math.max(-10,Math.ceil(n.length*7.8)+8+pt.x-m.getSize().x),9]})}).addTo(names)
 }
 const beach=mapped.find(z=>z.group==='syd-km'&&z.k==='G')
 if(beach&&m.getZoom()>=13&&m.getZoom()<17)stamp('Off-leash · 60–61',beach.p,false)
 if(m.getZoom()>=15){
  for(const z of mapped)if(z.landmarks)for(const [name,y,x] of z.landmarks)stamp(name,[y,x],false)
 }
 if(m.getZoom()>=16){
  for(const [n,y,x] of [['Gate 60',-33.949403,151.166047],['Gate 61',-33.948726,151.166779],['Boat ramp',-34.00698,151.19222],['Groyne 4',-34.007,151.19425],['Wharf',-33.5904,151.3012]])stamp(n,[y,x],false)
 }
 if(activePlace&&!selected)stamp(activePlace.name,activePlace.point,true)
 for(const place of localLabels){
  if(place.minZoom>m.getZoom())break
  stamp(place.name,place.point,true)
 }
 if(m.getZoom()>=14&&m.getCenter().distanceTo([-32.784,152.075])<3600){
  stamp('Birubi Beach',[-32.7867,152.071],false)
  stamp('Robinson Reserve',[-32.7849,152.0785],false)
  stamp('Worimi',[-32.7848,152.064],false)
 }
 if(m.getZoom()>=14&&m.getCenter().distanceTo([-35.313,150.472])<2800){
  for(const [label,y,x] of [['BA8',-35.31028,150.4726],['BA3',-35.31453,150.472],['BA2',-35.31547,150.4721],['BA1',-35.31694,150.4725]])stamp(label,[y,x],false)
 }
 if(m.getZoom()>10)for(const z of mapped)if(!(z.group==='syd-km'&&m.getZoom()>=13)&&!(z.botany&&m.getZoom()>=16&&z.group)&&!/boundary|National Park|Breakwall|nesting|park transition/.test(z.n))stamp(z.n.split(' ·')[0],z.p,false)
}

function inRegion(z){
 if(!region)return true
 if(region===1)return !z.region
 if(region===4)return !!z.sydney
 return area(z)===regions[region]
}
function overview(){
 if(region===2)m.setView([-35.831,150.191],14)
 else if(region===3)m.setView([-35.046,150.708],11.75)
 else if(region===1)m.fitBounds([[-37.51,149.79],[-34.81,150.85]],{padding:[34,36]})
 else if(regions[region]==='Port Stephens')m.setView([-32.785,152.073],14)
 else m.fitBounds(zones.filter(inRegion).map(z=>z.g?z.g[1]:z.p),{padding:[38,56],maxZoom:14,animate:false})
}
const boundsCache=new WeakMap()
let frame
function draw(){
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint()})
}
function paint(){
 const bounds=m.getBounds(),zoom=m.getZoom()
 if(paintedBounds&&paintedZoom===zoom&&paintedBounds.contains(bounds)){
  drawNames()
  return
 }
 const viewport=bounds.pad(.35)
 paintedBounds=viewport
 paintedZoom=zoom
 layer.clearLayers()
 let seen=new Set()
 for(const z of mapped){
  let color=colors[effective(z)],shape
  if(z.g&&zoom>=11){
   const polygon=z.g[0],detail=m.getZoom()>=12
   if(!boundsCache.has(z))boundsCache.set(z,L.latLngBounds(z.g[1]))
   if(!boundsCache.get(z).intersects(viewport))continue
   const estimate=polygon&&(z.group==='syd-km'||((z.ccSite||z.s==='BV')&&z.k==='G'))
   const weight=estimate&&m.getZoom()<16?5:polygon?2.5:detail?6:3
   const factory=polygon?L.polygon:L.polyline
   const path=z.g[1]
   factory(path,{color:'white',weight:weight+2.5,fill:false,opacity:.92,interactive:false}).addTo(layer)
   shape=factory(path,{color,weight,fillOpacity:estimate?.52:z.k==='U'?.12:.38,dashArray:estimate&&m.getZoom()>=17?'7 4':effective(z)==='U'?'5 6':z.conditional?'8 4':null}).addTo(layer)
   shape.on('click',()=>show(z))
   shape.bindTooltip(esc(z.n)+' · '+label(z),{sticky:true})
  }
  if((!z.g||m.getZoom()<12)&&viewport.contains(z.p)){
   if(seen.has(String(z.p)))continue
   seen.add(String(z.p))
   const mixed=!z.ccSite&&(!filter||!!selected)&&mixedZones.has(z)
   shape=L.circleMarker(z.p,{radius:m.getZoom()<10?4:8,weight:2,color:'#fff',fillColor:z.referenceOnly?'#757e89':mixed?'#263949':color,fillOpacity:1}).addTo(layer)
   shape.on('click',()=>show(z))
  }
 }
 // Short signed exercise stretches disappear under adjacent restrictions at overview scale.
 if(zoom<15)for(const z of mapped){
  if((z.group==='syd-km'&&m.getZoom()>=14)||(!z.sydney&&!z.ccSite&&z.s!=='BV')||z.k!=='G'||!viewport.contains(z.p))continue
  L.circleMarker(z.p,{radius:m.getZoom()<10?5:8,weight:2,color:'#fff',fillColor:colors.G,fillOpacity:1})
   .addTo(layer).bindTooltip(esc(z.n)).on('click',()=>show(z))
 }
 drawNames()
}
m.on('moveend',draw)
let listDirty=false
let panned=false
m.on('dragstart',()=>{panned=true})
m.on('moveend',()=>{
 if(!panned)return
 panned=false
 if(selected||$('sheet').classList.contains('detail'))return
 if($('sheet').hidden)listDirty=true
 else browse(true)
})
function browse(keepMatches=false){
 if(keepMatches!==true)matchRings.clearLayers()
 listDirty=false
 selected=null
 $('sheet').classList.remove('detail')
 const q=normalize($('q').value)
 const intent=q.match(/\b(off ?lea(?:sh|d)|on ?lea(?:sh|d)|no dogs|unverified|unknown)\b/)
 const kind=!intent?'':intent[0].startsWith('off')?'G':intent[0].startsWith('on')?'B':intent[0]==='no dogs'?'R':'U'
 const words=(intent?q.replace(intent[0],''):q).split(' ').filter(Boolean)
 const lastPlace=activePlace
 const term=words.join(' ')
 if(beachChoice&&normalize(beachChoice.n.split(' · ')[0])!==term)beachChoice=null
 activePlace=beachChoice?null:findPlace(words)
 if(lastPlace!==activePlace)draw()
 function matches(z){
  if(beachChoice)return area(z)===area(beachChoice)&&normalize(z.n.split(' · ')[0])===term
  if(activePlace||!term)return true
  switch(term){
   case 'south coast':return !z.region
   case 'sapphire coast':case 'far south coast':return z.s==='BV'
   case 'sydney':case 'greater sydney':return !!z.sydney
   case 'central coast':return z.region==='Central Coast'
   case 'botany bay':return !!z.botany
   case 'jervis bay':return normalize(z.a||'').includes('jervis bay')
   default:return words.every(word=>searchIndex.get(z).terms.includes(word))
  }
 }
 visible=zones.filter(z=>(!kind||effective(z)===kind)&&(saved||q||inRegion(z))&&(!filter||filter===effective(z))&&(!saved||favs.includes(key(z)))&&matches(z))
 if(activePlace){
  const origin=L.latLng(activePlace.point)
  placeDistances=new Map(visible.map(z=>[z,origin.distanceTo(z.p)]))
  // Expand for inland towns, but never return a distant beach just to fill a filter.
  const radius=Math.min(31000,Math.max(5000,Math.min(...placeDistances.values())+3500))
  visible=visible.filter(z=>placeDistances.get(z)<=radius)
 }
 const notices=visible.filter(z=>z.changes?.length)
 const unreadCount=notices.reduce((n,z)=>n+unread(z),0)
 if(changedOnly)visible=notices
 const centre=m.getCenter(),distance=activePlace?placeDistances:new Map(visible.map(z=>[z,centre.distanceTo(z.p)]))
 const rank=z=>{const name=searchIndex.get(z).name;return activePlace?0:!q?0:name===q?0:name.startsWith(q+' ')?1:name.includes(q)?2:3}
 visible.sort((a,b)=>rank(a)-rank(b)||(changedOnly?unread(b)-unread(a):0)||(((!q&&region===4)||q==='botany bay'||q==='sydney')&&!filter?Number(b.k==='G')-Number(a.k==='G'):0)||distance.get(a)-distance.get(b))
 $('saved').innerHTML=icon('heart',saved)+'Saved'+(favs.length?' <b>'+favs.length+'</b>':'')
 $('saved').setAttribute('aria-pressed',saved)
 if(!$('regions').firstChild){
  $('regions').innerHTML='<select aria-label="Choose list region" onchange="switchTo(+this.value)">'+regions.map((r,i)=>'<option value="'+i+'">'+(i?r:'All regions')+'</option>').join('')+'</select>'+icon('down')
  $('filters').innerHTML=['',...Object.keys(labels)].map((k,i)=>'<button onclick="choose('+i+')">'+(k?dot(k)+labels[k]:'All')+'</button>').join('')
 }
 $('regions').firstChild.value=region
 $('regions').hidden=saved||!!q
 const keys=['',...Object.keys(labels)]
 Array.from($('filters').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(filter===keys[i])))
 $('hint').textContent=''
 if(filter||changedOnly||saved)$('hint').innerHTML='<b>'+(changedOnly?'Rule changes':saved?'Saved':labels[filter])+'</b><small>'+visible.length+(visible.length===1?' matching section':' matching sections')+'</small>'

 const changeButton=notices.length||changedOnly?'<button id=changes aria-pressed="'+changedOnly+'" onclick="toggleChanges()">'+icon(changedOnly?'back':'updates')+(changedOnly?'All results':'Rule changes')+'<span>'+(unreadCount?unreadCount+' unread · ':'')+notices.length+(notices.length===1?' site':' sites')+'</span>'+icon('right')+'</button>':''
 const mapAction=(q||saved)&&visible.length?'<button id=fitMatches onclick="fitResults()">'+icon('home')+'Show on map</button>':''
 const count=visible.length
 $('count').textContent=count+(activePlace?' nearby · straight line':count===1?' section':' sections')
 $('mapAction').innerHTML=mapAction
 $('list').innerHTML=sponsorCard(q)+(q?'':changeButton)+(count?'':'<p class="empty">'+(saved&&!favs.length?'Tap the heart on a beach to save it here.':'Try a different place or clear your filters.')+'</p>')
 $('list').scrollTop=0
 rendered=0
 appendRows()
 updateMapScope()
}
function sponsorCard(q){
 if(q.length<2||saved||changedOnly)return ''
 const ad=sponsors.find(a=>a.terms.some(term=>normalize(term)===q)&&/^https:\/\//.test(a.url))
 return ad?'<a class=sponsor rel="sponsored noreferrer" href="'+esc(ad.url).replaceAll('"','&quot;')+'"><small>Sponsored</small><strong>'+esc(ad.name)+' '+icon('arrow')+'</strong><small>'+esc(ad.description)+'</small></a>':''
}
let rendered=0
function appendRows(){
 const start=rendered,end=Math.min(start+32,visible.length)
 if(end<=start||$('sheet').classList.contains('detail'))return
 rendered=end
 $('list').insertAdjacentHTML('beforeend',visible.slice(start,end).map((z,j)=>{
  const distance=distanceLabel(z)
  const history=z.changes?'<small class="changeNote">'+icon('updates')+(unread(z)?'Unread change':'Rule history')+' · '+esc(z.changes[0].date)+'</small>':''
  const meta=activePlace||(!saved&&!q&&region>1)?'':' · '+esc(area(z))
  return '<button class=row onclick="show(visible['+(j+start)+'])"><span>'+esc(z.n)+
   '<small>'+dot(effective(z))+label(z)+meta+'</small>'+history+'</span>'+
   (favs.includes(key(z))?'<span class="marked" aria-label="Saved">'+icon('heart',true)+'</span>':'')+
   (distance?'<span class="distance" aria-label="'+distance+' straight line from '+(activePlace?esc(activePlace.name):'your position')+'">'+distance+'</span>':'')+
   icon('right')+'</button>'
 }).join(''))
}
$('list').addEventListener('scroll',()=>{
 const el=$('list')
 if(el.scrollTop+el.clientHeight>el.scrollHeight-480)appendRows()
},{passive:true})
function toggleChanges(){
 changedOnly=!changedOnly
 browse()
 if(visible.length)m.fitBounds(visible.map(z=>z.g?z.g[1]:z.p),{padding:[44,54],maxZoom:15,animate:false})
 settle(changedOnly&&visible.length>1?'full':'mid')
}
function openAnna(){
 switchTo(regions.indexOf('Port Stephens'))
 show(zones.find(z=>z.rule==='birubi'))
}
function choose(i){filter=['',...Object.keys(labels)][i];browse();$('filters').children[i].scrollIntoView({block:'nearest',inline:'nearest'})}
function switchTo(i){
 hideOptions()
 changedOnly=false;region=i;filter='';saved=false;$('q').value=''
 if(settling||panel.classList.contains('large'))commitSheet('mid')
 overview();browse()
}
function show(z){
 hideOptions()
 matchRings.clearLayers()
 $('q').blur()
 listDirty=false
 revealPanel()
 selected=z
 $('sheet').classList.add('detail')
 $('hint').innerHTML='<b>'+esc(z.n)+'</b><small>'+(z.s==='E'?'Council geometry':z.group==='syd-km'&&z.k==='G'?'24/7 · Estimated area · check signs':z.ccSite?(z.k==='G'?'Estimated area · follow signs':z.k==='U'?'Check limits before entry':'Beach prohibition · check signs'):z.g?'Indicative section · check signs':'No verified extent')+'</small>'
 if(z.group==='syd-km'&&z.k!=='R'){
  const paths=zones.filter(v=>v.group===z.group&&v.k!=='R').map(v=>v.g[1])
  m.fitBounds(paths,{paddingTopLeft:[25,96],paddingBottomRight:[72,95],maxZoom:18.5,animate:false})
 }
 else if(z.rule==='birubi')m.setView([-32.7842,152.075],15)
 else if(z.g)m.fitBounds(z.g[1],{paddingTopLeft:[40,80],paddingBottomRight:[55,95],maxZoom:17})
 else m.setView(z.p,z.n==='Kingston Beach'?15:14)
 updateMapScope()
 let html='<div class=bar><h2>'+esc(z.n)+'</h2><button id=heart aria-label="Save section">'+icon('heart',favs.includes(key(z)))+'</button></div><small>'+area(z)+' · '+(z.s==='E'?'Council layer':z.g?esc(z.method):'Location only')+'</small>'
 if(z.landmarks){
  html+='<div class="landmarks" aria-label="Map landmarks">'+z.landmarks.map(([name,y,x])=>'<button onclick="m.setView(['+y+','+x+'],17);settle(\'mid\')">'+icon('pin')+esc(name)+'</button>').join('')+'</div>'
 }
 html+=changeHistory(z)
 markRead(z)
 if(z.s==='M'&&statusAt(z)==='U')html+='<strong>Restriction needs a fresh check.</strong>';
 if(z.conditional&&!z.sydney)html+='<p class=warning>Conditional only. Check land manager, nesting areas and signs.</p>'
 if(z.page)html+='<button style="color:var(--accent);padding:0" onclick="guide('+z.page+')">View council map ↗</button>'
 for(const v of [z,...group(z).filter(x=>x!==z).sort((a,b)=>m.distance(a.p,z.p)-m.distance(b.p,z.p))]){
  let time=v.rule?'Local schedule':v.k==='Y'?(v.s==='E'?'Nov–Apr · No dogs 9 am–5 pm. Off-leash outside those hours. May–Oct · Off-leash all day.':v.n.includes('Narrawallee')?'Daylight saving · Off-leash 4 pm–8 am. Standard time · Off-leash all day. Otherwise on-leash.':'Oct–Apr · Off-leash 4 pm–8 am. May–Sep · 3 pm–10 am. Otherwise on-leash.'):''
  html+='<article>'+(v===z?'':'<button class=jump onclick="show(zones['+zones.indexOf(v)+'])">'+esc(v.n)+' ↗</button><br>')+dot(effective(v))+'<b>'+label(v)+'</b>'+(time?' · <span data-clock="'+zones.indexOf(v)+'"></span>':'')+'<p>'+esc(v.d)+'</p>'+(time&&!v.rule&&v.s!=='E'?'<p>'+time+'</p>':'')+'</article>'
 }
 $('list').innerHTML=html+'<article><small>'+(z.checked||((z.group==='syd-km'?'24':z.region?'23':'19')+' Dec 2026'))+' snapshot · Check signs and nesting closures on site. No live updates.</small><a href="'+(z.url||sources[z.s])+'">Source ↗</a>'+(z.siteRef?'<a href="'+z.siteRef+'">Council location ↗</a>':'')+(z.more?'<a href="'+z.more+'">'+(z.group==='syd-km'?'Access diagram · old hours ↗':'Additional reference ↗')+'</a>':'')+(z.boundaryRef?'<a href="'+z.boundaryRef+'">'+(z.boundaryRef.includes('amazonaws')?'Draft · access context only':z.boundaryRef.includes('nsw.gov.au')?'NSW boundary description':'Local landmark guide')+' ↗</a>':'')+(z.place?'<a href="'+z.place+'">'+(z.n.startsWith('Narrawallee')?'Council access map · Figure 2':'Shoalhaven visitor directory')+' ↗</a>':'')+'</article>'
 for(const el of $('list').querySelectorAll('a,button.jump,article+button,button[onclick^="guide"]')){
  if(el.textContent.endsWith('↗'))el.innerHTML=el.innerHTML.replace(/↗$/,icon('arrow'))
 }
 $('list').scrollTop=0
 function renderHeart(){
  const on=favs.includes(key(z))
  $('heart').innerHTML=icon('heart',on)
  $('heart').setAttribute('aria-pressed',on)
  $('heart').setAttribute('aria-label',on?'Remove saved section':'Save section')
 }
 renderHeart()
 $('heart').onclick=()=>{const k=key(z);favs=favs.includes(k)?favs.filter(v=>v!==k):[...favs,k];try{localStorage.coastFavs=JSON.stringify(favs)}catch{}renderHeart()}
 clock()
}
function clock(){document.querySelectorAll('[data-clock]').forEach(el=>{const k=statusAt(zones[+el.dataset.clock]);el.textContent=k==='U'?'Check signs & dates':labels[k]+' now (Sydney)'})}
setInterval(clock,15000);document.addEventListener('visibilitychange',clock)
function guide(i){$('photo').onerror=()=>{$('viewer').close();$('hint').innerHTML='<a href="https://doc.shoalhaven.nsw.gov.au/Displaydoc.aspx?Record=D23/449915#page='+i+'">Open council map online ↗</a>'};$('photo').src='maps/'+i+'.jpg';$('photo').style.width='';$('viewer').showModal();$('viewer').scrollTo(0,0)}
$('zoomMap').onclick=()=>$('photo').style.width=$('photo').style.width?'':'1150px'
$('closeMap').onclick=()=>$('viewer').close()
$('back').onclick=browse
$('saved').onclick=()=>{
 saved=!saved
 if(saved){
  filter='';changedOnly=false;beachChoice=null
  $('q').value=''
  $('q').blur()
  hideOptions()
 }
 browse()
}
$('q').oninput=()=>{beachChoice=null;changedOnly=false;browse();suggest()}
const matchRings=L.layerGroup().addTo(m)
function fitResults(){
 hideOptions()
 $('q').blur()
 matchRings.clearLayers()
 if(!visible.length)return
 if(!activePlace&&visible.length===1){show(visible[0]);return}
 // Outline matches without replacing adjacent access restrictions.
 if(visible.length<=80)for(const z of visible){
  L.circleMarker(z.p,{radius:13,weight:2,color:'#122a32',fill:false,interactive:false}).addTo(matchRings)
  L.circleMarker(z.p,{radius:11,weight:2,color:'#fff',fill:false,interactive:false}).addTo(matchRings)
 }
 const extents=visible.map(v=>v.g?v.g[1]:v.p)
 if(activePlace)extents.push(activePlace.point)
 m.fitBounds(extents,{padding:[44,62],maxZoom:15,animate:false})
 settle('mid')
}
$('q').onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing){
  e.preventDefault()
  if(!$('options').hidden&&!activePlace&&!broadPlaces.has(compactName($('q').value))&&!visible.length)return pickOption(0)
  hideOptions();$('q').blur();fitResults()
 }
 if(e.key==='Escape')hideOptions()
}
$('mapSearch').onclick=()=>{
 if(panel.hidden)commitSheet('mid')
 filter='';saved=false;changedOnly=false
 browse()
 $('q').focus({preventScroll:true})
 $('q').select()
}
$('q').onfocus=()=>{settle('full');suggest()}
const panel=$('sheet'),handle=$('expand'),restore=$('restore')
const compact=matchMedia('(max-width:559px) and (min-height:461px)')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let drag=null,settling=null,skipTap=false,sheetFrame=0
function syncMap(){
 if($('map').clientHeight)m.invalidateSize({animate:false})
}
new ResizeObserver(syncMap).observe($('map'))
function geometry(){
 const h=window.innerHeight
 return {full:h*.06,mid:h-Math.min(.72*h,Math.max(.46*h,336)),hidden:h}
}
function place(y,stops){
 panel.style.transform='translate3d(0,'+(y-stops.full)+'px,0)'
}
function clearMotion(){
 cancelAnimationFrame(sheetFrame);sheetFrame=0
 if(settling){settling.cancel();settling=null}
 panel.style.transform=''
 panel.classList.remove('moving')
 drag=null
}
function commitSheet(state){
 clearMotion()
 const closed=state==='hidden'
 panel.classList.toggle('large',state==='full')
 panel.hidden=closed
 restore.hidden=!closed
 document.body.classList.toggle('mapOnly',closed)
 const wasExtended=document.body.classList.contains("underlay")
 document.body.classList.remove("underlay")
 handle.setAttribute('aria-label',state==='full'?'Reduce panel height':'Expand panel')
 handle.setAttribute('aria-expanded',String(state==='full'))
 if(closed){
  hideOptions()
  restore.lastElementChild.textContent=panel.classList.contains('detail')?'Details':'Beaches'
  restore.focus({preventScroll:true})
 }
 if(wasExtended&&!closed)m.invalidateSize({pan:false,animate:false})
 else syncMap()
}
// Extend the map once, without shifting its existing pixels under the finger.
function uncover(){
 if(document.body.classList.contains('underlay'))return
 document.body.classList.add('underlay')
 m.invalidateSize({pan:false,animate:false})
}
function settle(state,from=panel.getBoundingClientRect().top){
 const stops=geometry()
 clearMotion()
 if(!compact.matches||reduced.matches||Math.abs(from-stops[state])<1){
  commitSheet(state)
  return
 }
 if(state==='hidden')uncover()
 panel.hidden=false
 restore.hidden=true
 panel.classList.add('moving')
 const transform=y=>'translate3d(0,'+(y-stops.full)+'px,0)'
 const animation=panel.animate([{transform:transform(from)},{transform:transform(stops[state])}],{
  duration:Math.min(340,185+Math.abs(from-stops[state])*.38),
  easing:'cubic-bezier(.2,.8,.25,1)',fill:'both'
 })
 settling=animation
 animation.onfinish=()=>{if(settling===animation)commitSheet(state)}
}
function hidePanel(){settle('hidden')}
function revealPanel(){
 if(panel.hidden||settling||panel.classList.contains('large'))settle('mid',panel.hidden?innerHeight:panel.getBoundingClientRect().top)
}
restore.onclick=()=>{
 revealPanel()
 if(listDirty)browse(true)
 $('hideSheet').focus({preventScroll:true})
}
$('hideSheet').onclick=hidePanel
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!panel.hidden&&!$('viewer').open&&e.target!==$('q'))hidePanel()
})
handle.onclick=e=>{
 if(!skipTap||e.detail===0)settle(panel.classList.contains('large')?'mid':'full')
 skipTap=false
}
function startGesture(y,id){
 const top=panel.getBoundingClientRect().top
 const origin=panel.classList.contains('large')?'full':'mid'
 const stops=geometry()
 if(settling){
  clearMotion()
  panel.classList.add('moving')
  place(top,stops)
 }
 drag={y,id,top,origin,stops,last:y,time:performance.now(),v:0,current:top,moved:false}
}
function moveGesture(y){
 const d=drag
 if(!d)return
 const delta=y-d.y
 if(!d.moved&&Math.abs(delta)<4)return
 if(!d.moved){
  d.moved=true
  panel.classList.add('moving')
 }
 const now=performance.now(),dt=now-d.time
 if(dt>=5){
  d.v=(y-d.last)/dt
  d.time=now;d.last=y
 }
 const raw=d.top+delta
 d.current=Math.min(d.stops.hidden,Math.max(d.stops.full,raw))
 if(!sheetFrame)sheetFrame=requestAnimationFrame(()=>{
  sheetFrame=0
  if(drag!==d)return
  if(d.current>d.stops.mid+1)uncover()
  place(d.current,d.stops)
 })
}
function endGesture(cancelled=false){
 const d=drag
 if(!d)return
 drag=null
 if(!d.moved&&!panel.classList.contains('moving'))return
 skipTap=d.moved
 const {full,mid,hidden:bottom}=d.stops
 const speed=performance.now()-d.time<90?d.v:0
 const projected=d.current+Math.max(-140,Math.min(140,speed*145))
 let next=projected<(full+mid)/2?'full':projected>(mid+bottom)/2?'hidden':'mid'
 if(Math.abs(speed)>.55&&Math.abs(d.current-d.top)>22){
  if(speed<0)next=d.current>mid+60?'mid':'full'
  else next=d.origin==='full'&&d.current<mid+55?'mid':'hidden'
 }
 settle(cancelled?d.origin:next,d.current)
}
panel.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!compact.matches)return
 skipTap=false
 if(e.target!==handle&&!e.target.matches('header .bar,header h1,#list h2'))return
 startGesture(e.clientY,e.pointerId)
 e.target.setPointerCapture(e.pointerId)
})
panel.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)moveGesture(e.clientY)})
panel.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)endGesture()})
panel.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)endGesture(true)})
// Decide who owns a touch at the top edge only. Once scrolling, let WebKit
// handle the whole gesture, including momentum and rubber-banding.
const list=$('list')
let edge
list.addEventListener('touchstart',e=>{
 edge=null
 if(drag||!compact.matches||list.scrollTop>0||e.touches.length!==1||e.target.closest('h2'))return
 const t=e.touches[0]
 edge={x:t.clientX,y:t.clientY}
},{passive:true})
list.addEventListener('touchmove',e=>{
 if(!edge||!e.cancelable||e.touches.length!==1)return
 const t=e.touches[0],dy=t.clientY-edge.y
 if(!drag){
  if(Math.abs(dy)<4)return
  if(Math.abs(t.clientX-edge.x)>Math.abs(dy)||(dy<0&&panel.classList.contains('large'))){
   edge=null;return
  }
  startGesture(edge.y,'list')
 }
 e.preventDefault()
 moveGesture(t.clientY)
},{passive:false})
for(const type of ['touchend','touchcancel'])list.addEventListener(type,()=>{
 edge=null
 if(drag?.id==='list')endGesture(type==='touchcancel')
},{passive:true})
window.addEventListener('resize',()=>{
 if(drag||settling)commitSheet(panel.classList.contains('large')?'full':'mid')
})
$('plus').onclick=()=>m.zoomIn()
$('minus').onclick=()=>m.zoomOut()
$('home').onclick=()=>switchTo(0)
let locating=false,locationTimer,interaction=0,accuracyRing
// A delayed fix must never pull someone away from a search or a map gesture.
for(const type of ['pointerdown','keydown','wheel','input'])document.addEventListener(type,()=>interaction++,{capture:true,passive:true})
function positionStatus(text){
 clearTimeout(locationTimer)
 $('positionStatus').textContent=text
 $('positionStatus').hidden=!text
 if(text&&!locating)locationTimer=setTimeout(()=>positionStatus(''),5500)
}
async function positionMap(request){
 if(locating)return
 const generation=interaction
 locating=true
 $('loc').setAttribute('aria-busy','true')
 positionStatus('Finding your location…')
 const fix=await request
 locating=false
 $('loc').removeAttribute('aria-busy')
 if(fix.error){
  positionStatus(fix.error==='denied'?'Location off. Search or allow access in Settings.':'Location unavailable. Tap My position to retry.')
  return
 }
 positionStatus('')
 const point=L.latLng(fix.lat,fix.lng)
 if(gps)m.removeLayer(gps)
 if(accuracyRing)m.removeLayer(accuracyRing)
 accuracyRing=L.circle(point,{radius:fix.accuracy,color:'#007aff',weight:1,opacity:.45,fillOpacity:.1,interactive:false}).addTo(m)
 gps=L.marker(point,{icon:L.divIcon({className:'userDot',iconSize:[20,20]}),interactive:false,keyboard:false,zIndexOffset:2000}).addTo(m)
 if(generation!==interaction)return
 const zoom=Math.max(7,Math.min(15,m.getBoundsZoom(accuracyRing.getBounds(),false,[64,90])))
 m.setView(point,zoom,{animate:false})
 region=0;filter='';saved=false;changedOnly=false;$('q').value=''
 $('sheet').classList.remove('large')
 browse()
 $('hint').innerHTML='<b>'+(fix.accuracy>200?'Approximate location':'Current location')+'</b><small>Beaches by distance</small>'
}
$('loc').onclick=()=>{if(!locating)positionMap(locateOnce())}
$('info').onclick=()=>{
 panel.classList.add('detail');settle('full');updateMapScope()
 $('list').innerHTML='<h2>About this map</h2><article>Choose a region to centre the map and narrow the list. Pan beyond it to see other beaches. Search a suburb, town or bay across all regions. Nearby distances run in a straight line from the place centre to each section marker. Water and access routes can make travel much longer. Only status, saved and change filters limit the map. South Coast includes Shoalhaven, Jervis Bay, Eurobodalla and the Sapphire Coast to the Victorian border. Offline snapshot • December 2026. Selected coastal sections up to Anna Bay. Gaps do not indicate permission. Check signs before entering. Purple identifies a privately operated dog-friendly park with entry conditions. Grey marks unresolved access or a location without a mapped extent. Dark pins group different rules. A pin never defines a legal boundary.</article><article>Eurobodalla lines and polygons come from Council. Other shapes follow approximate beach and street features. Dashed blue shows the public on-leash default only where council rules apply. Grey shows unknown access. Check council diagrams and signs. Satellite and Road request NSW tiles online. Offline uses local roads and water. Rule changes are saved with this edition. Unread counts are stored on this device and clear when you open the beach. No live alerts, closures or routing.</article><article>Beach outlines, roads, northern shoreline and Sydney waterways adapted from © OpenStreetMap contributors (ODbL). NSW imagery © Airbus DS 2025 via DCCEEW and NSW DCS. Hydrography and shoreline adapted from NSW DCS Spatial Services, NSW Water Theme (CC BY 4.0). Land adapted from ABS ASGS 2025 LGA boundaries (CC BY 4.0). Some place names from GeoNames (CC BY 4.0). Leaflet 1.9.4. Links require internet.<a href="https://www.openstreetmap.org/copyright">OpenStreetMap licensing</a><a href="'+sources.E+'">Eurobodalla Council</a><a href="'+council+'">Shoalhaven City Council</a><a href="'+sources.P+'">Parks Australia</a><a href="'+sources.N+'">NSW National Parks</a></article>'
 $('list').scrollTop=0
}
if(!['kutti','changes','callala','narrawallee','sydney','greater','botany','kyeemagh','silver'].includes(hash))switchTo(hash==='eurobodalla'?2:hash==='shoalhaven'?3:hash==='southcoast'?1:0)

if(hash==='callala'||hash==='narrawallee')region=3
if(hash==='callala')show(zones.find(z=>z.n==='Callala Beach · central'))
if(hash==='narrawallee')show(zones.find(z=>z.n.includes('BA8–BA3')))

if(hash==='kutti'){switchTo(4);show(zones.find(z=>z.n==='Kutti Beach'))}
if(hash==='changes'){switchTo(4);toggleChanges()}
if(hash==='anna')openAnna()
if(hash==='central')switchTo(regions.indexOf('Central Coast'))
if(hash==='northentrance'){
 switchTo(regions.indexOf('Central Coast'))
 show(zones.find(z=>z.ccSite==='North Entrance Beach'&&z.k==='G'))
}
if(['sydney','greater'].includes(hash))switchTo(4)
if(['botany','kyeemagh','silver'].includes(hash)){
 switchTo(4)
 $('q').value='Botany Bay'
 $('q').oninput()
 if(hash==='botany')fitResults()
 if(hash!=='botany')show(zones.find(z=>z.botany&&z.k==='G'&&z.n.toLowerCase().startsWith(hash)))
}
setupLayers(m,style)
requestAnimationFrame(()=>requestAnimationFrame(loadLocalMap))

if(initialFix)positionMap(initialFix)
