const $=id=>document.getElementById(id), regions=['NSW Coast','South Coast','Eurobodalla','Shoalhaven','Greater Sydney',...new Set(zones.filter(z=>z.region&&!z.sydney).map(z=>z.region))]
const labels={G:'Off-leash',Y:'Timed',B:'On-leash',R:'No dogs',D:'Private park',U:'Unverified'}, colors={G:'#009c63',Y:'#ffb000',B:'#1676dc',R:'#e43645',D:'#8058bc',U:'#757e89'}
const council='https://www.shoalhaven.nsw.gov.au/Community-and-culture/Sports-and-leisure/Dog-off-leash-and-prohibited-areas'
const sources={E:'https://www.esc.nsw.gov.au/residents/pets/dog-friendly-beaches-and-areas',S:'https://doc.shoalhaven.nsw.gov.au/LinkGeneratorAPI/record/8901006/preview_latest_final_version_pdf',P:'https://parksaustralia.gov.au/news/booderee-national-park-vertebrate-pest-1080-and-canid-pest-ejector-cpe-program/',N:'https://www.nationalparks.nsw.gov.au/visit-a-park/parks/jervis-bay-national-park/visitor-info',M:'https://www.shoalhaven.nsw.gov.au/News-and-feedback/News-and-media/News/Hooded-Dotterel-protection-prompts-dog-restrictions-at-Monument-Beach',C:council,U:council}
sources.EU=sources.E
sources.C='https://doc.shoalhaven.nsw.gov.au/displaydoc.aspx?record=POL23/69#page=5'
for(const [id,slug] of Object.entries({EC:'cullendulla-creek-nature-reserve',AA:'murramarang-aboriginal-area',CI:'comerong-island-nature-reserve',NC:'narrawallee-creek-nature-reserve',CN:'conjola-national-park'}))sources[id]='https://www.nationalparks.nsw.gov.au/visit-a-park/parks/'+slug+'/visitor-info'
sources.D='https://www.defence.gov.au/sites/default/files/2022-12/beecroft-brochure.pdf#page=4'
for(const [code,park] of Object.entries({T:'murramarang',ET:'murramarang',EA:'eurobodalla',F:'meroo'}))sources[code]='https://www.nationalparks.nsw.gov.au/visit-a-park/parks/'+park+'-national-park/visitor-info'
const effective=z=>z.s==='M'?statusAt(z):z.k
const label=z=>z.conditional?(z.sydney?'Lead where permitted':'On-leash if public'):labels[effective(z)]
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
const towns=[['Nowra',-34.875,150.6],['Jervis Bay',-35.065,150.735],['Ulladulla',-35.36,150.46],['Batemans Bay',-35.71,150.175],['Tomakin',-35.826,150.19],['Moruya',-35.91,150.08],['Narooma',-36.22,150.12],['Huskisson',-35.039,150.67],['Vincentia',-35.07,150.674],['Broulee',-35.85,150.173],['Bendalong',-35.25,150.53],['Malua Bay',-35.79,150.226],['Kianga',-36.19,150.13],['Tuross Head',-36.055,150.13]]
towns.unshift(['Anna Bay',-32.777,152.084],['Newcastle',-32.928,151.779],['Sydney',-33.87,151.21],['Gosford',-33.426,151.34],['Wollongong',-34.425,150.891],['Kiama',-34.671,150.854],['Cronulla',-34.055,151.15],['Manly',-33.797,151.285],['Mona Vale',-33.677,151.305],['Terrigal',-33.449,151.443],['Redhead',-33.012,151.711],['Stockton',-32.913,151.785],['Budgewoi',-33.237,151.56])
towns.push(['Botany Bay',-33.979,151.189],['Kurnell',-34.014,151.21],['La Perouse',-33.986,151.236],['Kyeemagh',-33.948,151.161],['Brighton-Le-Sands',-33.96,151.148],['Ramsgate',-33.984,151.14],['Rose Bay',-33.875,151.266],['Mosman',-33.83,151.245],['Bayview',-33.657,151.288])
let changedOnly=false,region=0,filter='',saved=false,selected=null,gps,favs=[],visible=[]
try{favs=JSON.parse(localStorage.coastFavs||'[]')}catch{}
const dot=k=>'<i style="--c:'+colors[k]+'"></i>',area=z=>z.region||regions[z.s.startsWith('E')?2:3]
const key=z=>z.n+'|'+z.p,group=z=>zones.filter(v=>z.group?v.group===z.group:String(v.p)===String(z.p))
favs=favs.map(k=>{const z=zones.find(v=>v.oldKey===k);return z?key(z):k})
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function drawNames(){
 names.clearLayers()
 const taken=[],usedNames=new Set()
 function stamp(n,p,town){
  if(usedNames.has(n)||!m.getBounds().contains(p))return
  const pt=m.latLngToContainerPoint(p)
  if((pt.x>m.getSize().x-140&&pt.y<185&&n.length>8)||pt.x>m.getSize().x-73||pt.y<55||pt.y>m.getSize().y-34)return
  if(taken.some(t=>Math.abs(pt.y-t.y)<25&&Math.abs(pt.x-t.x)<145))return
  taken.push(pt);usedNames.add(n)
  L.marker(p,{interactive:false,keyboard:false,icon:L.divIcon({className:'label '+(town?'town':''),html:esc(n),iconAnchor:n.startsWith('Gate ')?[10,23]:town?[35,22]:[Math.max(-10,Math.ceil(n.length*7.8)+8+pt.x-m.getSize().x),9]})}).addTo(names)
 }
 const beach=visible.find(z=>z.group==='syd-km'&&z.k==='G')
 if(beach&&m.getZoom()>=13&&m.getZoom()<17)stamp('Off-leash · 60–61',beach.p,false)
 if(m.getZoom()>=16){
  for(const [n,y,x] of [['Gate 60',-33.949403,151.166047],['Gate 61',-33.948726,151.166779],['Boat ramp',-34.00698,151.19222],['Groyne 4',-34.007,151.19425],['Wharf',-33.5904,151.3012]])stamp(n,[y,x],false)
 }
 towns.forEach(([n,y,x])=>stamp(n,[y,x],true))
 if(m.getZoom()>=14&&m.getCenter().distanceTo([-32.784,152.075])<3600){
  stamp('Birubi Beach',[-32.7867,152.071],false)
  stamp('Robinson Reserve',[-32.7849,152.0785],false)
  stamp('Worimi',[-32.7848,152.064],false)
 }
 if(m.getZoom()>=14&&m.getCenter().distanceTo([-35.313,150.472])<2800){
  for(const [label,y,x] of [['BA8',-35.31028,150.4726],['BA3',-35.31453,150.472],['BA2',-35.31547,150.4721],['BA1',-35.31694,150.4725]])stamp(label,[y,x],false)
 }
 if(m.getZoom()>10)for(const z of visible)if(!(z.group==='syd-km'&&m.getZoom()>=13)&&!(z.botany&&m.getZoom()>=16&&z.group)&&!/boundary|National Park|Breakwall|nesting|park transition/.test(z.n))stamp(z.n.split(' ·')[0],z.p,false)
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
 else if(region===1)m.fitBounds([[-36.38,150.05],[-34.81,150.85]],{padding:[34,36]})
 else if(regions[region]==='Port Stephens')m.setView([-32.785,152.073],14)
 else m.fitBounds(zones.filter(inRegion).map(z=>z.g?z.g[1]:z.p),{padding:[38,56],maxZoom:14,animate:false})
}
const boundsCache=new WeakMap()
let frame
function draw(){
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint()})
}
function paint(){
 const viewport=m.getBounds().pad(.4)
 layer.clearLayers()
 let seen=new Set()
 for(const z of [...visible].sort((a,b)=>"UDBGYR".indexOf(a.k)-"UDBGYR".indexOf(b.k))){
  let color=colors[effective(z)],shape
  if(z.g){
   const polygon=z.g[0],detail=m.getZoom()>=12
   if(!boundsCache.has(z))boundsCache.set(z,L.latLngBounds(z.g[1]))
   if(!boundsCache.get(z).intersects(viewport))continue
   const estimate=z.group==='syd-km'&&polygon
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
   const mixed=!filter&&new Set(group(z).map(v=>v.k)).size>1
   shape=L.circleMarker(z.p,{radius:m.getZoom()<10?4:8,weight:2,color:'#fff',fillColor:z.referenceOnly?'#757e89':mixed?'#263949':color,fillOpacity:1}).addTo(layer)
   shape.on('click',()=>show(z))
  }
 }
 // Short signed exercise stretches disappear under adjacent restrictions at overview scale.
 if(m.getZoom()<15)for(const z of visible){
  if((z.group==='syd-km'&&m.getZoom()>=14)||!z.sydney||z.k!=='G'||!m.getBounds().contains(z.p))continue
  L.circleMarker(z.p,{radius:m.getZoom()<10?5:8,weight:2,color:'#fff',fillColor:colors.G,fillOpacity:1})
   .addTo(layer).bindTooltip(esc(z.n)).on('click',()=>show(z))
 }
 drawNames()
}
m.on('moveend',draw)
let listDirty=false
m.on('dragend',()=>{
 if(selected||$('sheet').classList.contains('detail'))return
 if($('sheet').hidden)listDirty=true
 else browse()
})
function browse(){
 listDirty=false
 selected=null
 $('sheet').classList.remove('detail')
 const normalize=t=>t.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
 const q=normalize($('q').value)
 visible=zones.filter(z=>inRegion(z)&&(!filter||filter===effective(z))&&(!saved||favs.includes(key(z)))&&normalize([z.n,z.a,z.d,area(z),z.n.replace(/[^a-z ]/gi,'')].join(' ')).includes(q))
 const notices=visible.filter(z=>z.changes?.length)
 const unreadCount=notices.reduce((n,z)=>n+unread(z),0)
 if(changedOnly)visible=notices
 const centre=m.getCenter(),distance=new Map(visible.map(z=>[z,centre.distanceTo(z.p)]))
 visible.sort((a,b)=>(changedOnly?unread(b)-unread(a):0)||((region===4||q==='botany bay'||q==='sydney')&&!filter?Number(b.k==='G')-Number(a.k==='G'):0)||distance.get(a)-distance.get(b))
 $('saved').textContent=saved?'♥ Saved':'♡ Saved'
 $('regions').innerHTML='<select aria-label="Choose a region" onchange="switchTo(+this.value)">'+regions.map((r,i)=>'<option value="'+i+'" '+(region===i?'selected':'')+'>'+r+'</option>').join('')+'</select>'
 $('filters').innerHTML=['',...Object.keys(labels)].map((k,i)=>'<button aria-pressed="'+(filter===k)+'" onclick="choose('+i+')">'+(k?dot(k)+labels[k]:'All')+'</button>').join('')
 $('hint').innerHTML='<b>'+regions[region]+'</b><small>Dashed = conditional or unknown</small>'
 const changeButton=notices.length||changedOnly?'<button id=changes aria-pressed="'+changedOnly+'" onclick="toggleChanges()">'+(changedOnly?'‹ All results':'Rule changes')+'<span>'+(unreadCount?unreadCount+' unread · ':'')+notices.length+' sites</span></button>':''
 $('list').innerHTML=changeButton+'<small id=count>'+visible.length+' records · '+(visible.length?'Select a section for rules':'Try another name or filter')+'</small>'+visible.map((z,i)=>'<button class=row onclick="show(visible['+i+'])">'+dot(effective(z))+'<span>'+esc(z.n)+(z.changes?'<span class=badge>'+(unread(z)?'● Unread change':'Rule history')+'</span><small>'+esc(z.changes[0].date)+'</small>':'')+'<small>'+label(z)+' · '+area(z)+'</small></span></button>').join('')
 $('list').scrollTop=0
 draw()
}
function toggleChanges(){
 changedOnly=!changedOnly
 browse()
 if(visible.length)m.fitBounds(visible.map(z=>z.g?z.g[1]:z.p),{padding:[44,54],maxZoom:15,animate:false})
 $('sheet').classList.toggle('large',changedOnly&&visible.length>1)
}
function openAnna(){
 switchTo(regions.indexOf('Port Stephens'))
 show(zones.find(z=>z.rule==='birubi'))
}
function choose(i){filter=['',...Object.keys(labels)][i];browse();$('filters').children[i].scrollIntoView({block:'nearest',inline:'nearest'})}
function switchTo(i){changedOnly=false;region=i;filter='';saved=false;$('q').value='';$('sheet').classList.remove('large');overview();browse()}
function show(z){
 listDirty=false
 revealPanel()
 selected=z
 $('sheet').classList.add('detail')
 $('hint').innerHTML='<b>'+esc(z.n)+'</b><small>'+(z.s==='E'?'Council geometry':z.group==='syd-km'&&z.k==='G'?'24/7 · Estimated area · check signs':z.g?'Indicative section · check signs':'No verified extent')+'</small>'
 if(z.group==='syd-km'&&z.k!=='R'){
  const paths=zones.filter(v=>v.group===z.group&&v.k!=='R').map(v=>v.g[1])
  m.fitBounds(paths,{paddingTopLeft:[25,96],paddingBottomRight:[72,95],maxZoom:18.5,animate:false})
 }
 else if(z.rule==='birubi')m.setView([-32.7842,152.075],15)
 else if(z.g)m.fitBounds(z.g[1],{paddingTopLeft:[40,80],paddingBottomRight:[55,95],maxZoom:17})
 else m.setView(z.p,z.n==='Kingston Beach'?15:14)
 visible=zones.filter(v=>z.botany?v.botany:area(z)===area(v));draw()
 let html='<div class=bar><h2>'+esc(z.n)+'</h2><button id=heart aria-label="Save section">'+(favs.includes(key(z))?'♥':'♡')+'</button></div><small>'+area(z)+' · '+(z.s==='E'?'Council layer':z.g?esc(z.method):'Location only')+'</small>'
 html+=changeHistory(z)
 markRead(z)
 if(z.s==='M'&&statusAt(z)==='U')html+='<strong>Restriction needs a fresh check.</strong>';
 if(z.conditional&&!z.sydney)html+='<p class=warning>Conditional only. Check land manager, nesting areas and signs.</p>'
 if(z.page)html+='<button style="color:var(--accent);padding:0" onclick="guide('+z.page+')">View council map ↗</button>'
 for(const v of [z,...group(z).filter(x=>x!==z).sort((a,b)=>m.distance(a.p,z.p)-m.distance(b.p,z.p))]){
  let time=v.rule?'Local schedule':v.k==='Y'?(v.s==='E'?'Nov–Apr · No dogs 9 am–5 pm. Off-leash outside those hours. May–Oct · Off-leash all day.':v.n.includes('Narrawallee')?'Daylight saving · Off-leash 4 pm–8 am. Standard time · Off-leash all day. Otherwise on-leash.':'Oct–Apr · Off-leash 4 pm–8 am. May–Sep · 3 pm–10 am. Otherwise on-leash.'):''
  html+='<article>'+(v===z?'':'<button class=jump onclick="show(zones['+zones.indexOf(v)+'])">'+esc(v.n)+' ↗</button><br>')+dot(effective(v))+'<b>'+label(v)+'</b>'+(time?' · <span data-clock="'+zones.indexOf(v)+'"></span>':'')+'<p>'+esc(v.d)+'</p>'+(time&&!v.rule&&v.s!=='E'?'<p>'+time+'</p>':'')+'</article>'
 }
 $('list').innerHTML=html+'<article><small>'+(z.group==='syd-km'?'24':z.region?'23':'19')+' Dec 2026 snapshot · Check signs and nesting closures. No live updates. Keep your dog under effective control.</small><a href="'+(z.url||sources[z.s])+'">Source ↗</a>'+(z.more?'<a href="'+z.more+'">'+(z.group==='syd-km'?'Access diagram · old hours ↗':'Additional reference ↗')+'</a>':'')+(z.place?'<a href="'+z.place+'">'+(z.n.startsWith('Narrawallee')?'Council access map · Figure 2':'Shoalhaven visitor directory')+' ↗</a>':'')+'</article>'
 $('list').scrollTop=0
 $('heart').onclick=()=>{const k=key(z);favs=favs.includes(k)?favs.filter(v=>v!==k):[...favs,k];try{localStorage.coastFavs=JSON.stringify(favs)}catch{}$('heart').textContent=favs.includes(k)?'♥':'♡'}
 clock()
}
function clock(){document.querySelectorAll('[data-clock]').forEach(el=>{const k=statusAt(zones[+el.dataset.clock]);el.textContent=k==='U'?'Check signs & dates':labels[k]+' now (Sydney)'})}
setInterval(clock,15000);document.addEventListener('visibilitychange',clock)
function guide(i){$('photo').onerror=()=>{$('viewer').close();$('hint').innerHTML='<a href="https://doc.shoalhaven.nsw.gov.au/Displaydoc.aspx?Record=D23/449915#page='+i+'">Open council map online ↗</a>'};$('photo').src='maps/'+i+'.jpg';$('photo').style.width='';$('viewer').showModal();$('viewer').scrollTo(0,0)}
$('zoomMap').onclick=()=>$('photo').style.width=$('photo').style.width?'':'1150px'
$('closeMap').onclick=()=>$('viewer').close()
$('back').onclick=browse
$('saved').onclick=()=>{saved=!saved;browse()}
$('q').oninput=()=>{changedOnly=false;browse();if(!$('q').value)overview();else if(visible.length)m.fitBounds(visible.map(v=>v.g?v.g[1]:v.p),{padding:[45,55],maxZoom:14,animate:false})}
$('q').onfocus=()=>$('sheet').classList.add('large')
const panel=$('sheet'),handle=$('expand'),restore=$('restore')
function syncMap(){
 if($('map').clientHeight)m.invalidateSize({animate:false})
}
new ResizeObserver(syncMap).observe($('map'))
function hidePanel(){
 restore.lastElementChild.textContent=panel.classList.contains('detail')?'Details':'Beaches'
 panel.hidden=true
 document.body.classList.add('mapOnly')
 restore.hidden=false
 syncMap()
 restore.focus({preventScroll:true})
}
function revealPanel(){
 restore.hidden=true
 document.body.classList.remove('mapOnly')
 panel.hidden=false
 panel.classList.remove('large')
 syncMap()
}
restore.onclick=()=>{revealPanel();if(listDirty)browse();$('hideSheet').focus({preventScroll:true})}
$('hideSheet').onclick=hidePanel
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!panel.hidden&&!$('viewer').open&&e.target!==$('q'))hidePanel()
})
new MutationObserver(()=>handle.setAttribute('aria-label',panel.classList.contains('large')?'Reduce panel height':'Expand panel')).observe(panel,{attributes:true,attributeFilter:['class']})
let drag=null,skipTap=false
handle.onclick=e=>{
 if(!skipTap||e.detail===0)panel.classList.toggle('large')
 skipTap=false
}
panel.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 skipTap=false
 if(e.target!==handle&&!e.target.matches('header .bar,header h1,#list h2'))return
 drag={y:e.clientY,id:e.pointerId}
 e.target.setPointerCapture(e.pointerId)
})
panel.addEventListener('pointercancel',()=>drag=null)
panel.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const distance=e.clientY-drag.y
 drag=null
 if(Math.abs(distance)<24)return
 skipTap=true
 if(distance>0)hidePanel()
 else panel.classList.add('large')
})
$('plus').onclick=()=>m.zoomIn()
$('minus').onclick=()=>m.zoomOut()
$('home').onclick=()=>switchTo(region)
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
  positionStatus(fix.error==='denied'?'Location off. Search or allow access in Settings.':'Location unavailable. Search or tap ◎ to retry.')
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
 $('sheet').classList.add('detail','large')
 $('list').innerHTML='<h2>About this map</h2><article>South Coast combines two council areas and nearby Jervis Bay park sites. Offline snapshot • December 2026. Selected coastal sections up to Anna Bay. Gaps do not indicate permission. Check signs before entering. Purple identifies a privately operated dog-friendly park with entry conditions. Grey marks unresolved access or a location without a mapped extent. Dark pins group different rules. A pin never defines a legal boundary.</article><article>Eurobodalla lines and polygons come from Council. Other shapes follow approximate beach and street features. Dashed blue shows the public on-leash default only where council rules apply. Grey shows unknown access. Check council diagrams and signs. Satellite and Road request NSW tiles online. Offline uses local roads and water. Rule changes are saved with this edition. Unread counts are stored on this device and clear when you open the beach. No live alerts, closures or routing.</article><article>Beach outlines, roads, northern shoreline and Sydney waterways adapted from © OpenStreetMap contributors (ODbL). NSW imagery © Airbus DS 2025 via DCCEEW and NSW DCS. Hydrography and shoreline adapted from NSW DCS Spatial Services, NSW Water Theme (CC BY 4.0). Land adapted from ABS ASGS 2025 LGA boundaries (CC BY 4.0). Some place names from GeoNames (CC BY 4.0). Leaflet 1.9.4. Links require internet.<a href="https://www.openstreetmap.org/copyright">OpenStreetMap licensing</a><a href="'+sources.E+'">Eurobodalla Council</a><a href="'+council+'">Shoalhaven City Council</a><a href="'+sources.P+'">Parks Australia</a><a href="'+sources.N+'">NSW National Parks</a></article>'
 $('list').scrollTop=0
}
if(!['kutti','changes','callala','narrawallee','sydney','greater','botany','kyeemagh','silver'].includes(hash))switchTo(hash==='eurobodalla'?2:hash==='shoalhaven'?3:hash==='southcoast'?1:0)

if(hash==='callala'||hash==='narrawallee')region=3
if(hash==='callala')show(zones.find(z=>z.n==='Callala Beach · central'))
if(hash==='narrawallee')show(zones.find(z=>z.n.includes('BA8–BA3')))

if(hash==='kutti'){switchTo(4);show(zones.find(z=>z.n==='Kutti Beach'))}
if(hash==='changes'){switchTo(4);toggleChanges()}
if(hash==='anna')openAnna()
if(['sydney','greater'].includes(hash))switchTo(4)
if(['botany','kyeemagh','silver'].includes(hash)){
 switchTo(4)
 $('q').value='Botany Bay'
 $('q').oninput()
 if(hash!=='botany')show(zones.find(z=>z.botany&&z.k==='G'&&z.n.toLowerCase().startsWith(hash)))
}
setupLayers(m,style)
requestAnimationFrame(()=>requestAnimationFrame(loadLocalMap))

if(initialFix)positionMap(initialFix)
