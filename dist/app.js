const $=id=>document.getElementById(id), regions=['South Coast','Eurobodalla','Shoalhaven']
const labels={G:'Off-leash',Y:'Timed',B:'On-leash',R:'No dogs',U:'Unverified'}, colors={G:'#009c63',Y:'#ffb000',B:'#1676dc',R:'#e43645',U:'#757e89'}
const council='https://www.shoalhaven.nsw.gov.au/Community-and-culture/Sports-and-leisure/Dog-off-leash-and-prohibited-areas'
const sources={E:'https://www.esc.nsw.gov.au/residents/pets/dog-friendly-beaches-and-areas',S:'https://doc.shoalhaven.nsw.gov.au/LinkGeneratorAPI/record/8901006/preview_latest_final_version_pdf',P:'https://parksaustralia.gov.au/news/booderee-national-park-vertebrate-pest-1080-and-canid-pest-ejector-cpe-program/',N:'https://www.nationalparks.nsw.gov.au/visit-a-park/parks/jervis-bay-national-park/visitor-info',M:'https://www.shoalhaven.nsw.gov.au/News-and-feedback/News-and-media/News/Hooded-Dotterel-protection-prompts-dog-restrictions-at-Monument-Beach',C:council,U:council}
sources.EU=sources.E
sources.D='https://www.defence.gov.au/sites/default/files/2022-12/beecroft-brochure.pdf#page=4'
for(const [code,park] of Object.entries({T:'murramarang',ET:'murramarang',EA:'eurobodalla',F:'meroo'}))sources[code]='https://www.nationalparks.nsw.gov.au/visit-a-park/parks/'+park+'-national-park/visitor-info'
const m=L.map('map',{zoomControl:false,attributionControl:false,preferCanvas:true,minZoom:7,maxZoom:18,zoomSnap:.25}).setView([-35.832,150.19],14)
L.polygon(land,{interactive:false,color:'#79b4aa',weight:1.4,fillColor:'#eff2dc',fillOpacity:1}).addTo(m)
L.polygon(water,{interactive:false,stroke:false,fillColor:'#acddeb',fillOpacity:1}).addTo(m)
L.polyline(shore,{interactive:false,color:'#679e97',weight:1.1}).addTo(m)
const layer=L.layerGroup().addTo(m),names=L.layerGroup().addTo(m)
const towns=[['Nowra',-34.875,150.6],['Jervis Bay',-35.065,150.735],['Ulladulla',-35.36,150.46],['Batemans Bay',-35.71,150.175],['Tomakin',-35.826,150.19],['Moruya',-35.91,150.08],['Narooma',-36.22,150.12],['Huskisson',-35.039,150.67],['Vincentia',-35.07,150.674],['Broulee',-35.85,150.173],['Bendalong',-35.25,150.53],['Malua Bay',-35.79,150.226],['Kianga',-36.19,150.13],['Tuross Head',-36.055,150.13]]
let region=0,filter='',saved=false,selected=null,gps,favs=[],visible=[]
try{favs=JSON.parse(localStorage.coastFavs||'[]')}catch{}
const dot=k=>'<i style="--c:'+colors[k]+'"></i>',area=z=>regions[z.s.startsWith('E')?1:2]
const key=z=>z.n+'|'+z.p,group=z=>zones.filter(v=>String(v.p)===String(z.p))
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function drawNames(){
 names.clearLayers()
 const taken=[]
 function stamp(n,p,town){
  if(!m.getBounds().contains(p))return
  const pt=m.latLngToContainerPoint(p)
  if(pt.x>m.getSize().x-73||pt.y<55||pt.y>m.getSize().y-34)return
  if(taken.some(t=>Math.abs(pt.y-t.y)<25&&Math.abs(pt.x-t.x)<145))return
  taken.push(pt)
  L.marker(p,{interactive:false,keyboard:false,icon:L.divIcon({className:'label '+(town?'town':''),html:esc(n),iconAnchor:town?[35,22]:[-10,9]})}).addTo(names)
 }
 towns.slice(0,m.getZoom()<10?7:99).forEach(([n,y,x])=>stamp(n,[y,x],true))
 if(m.getZoom()>10)for(const z of visible)if(!/boundary|National Park|Breakwall|nesting/.test(z.n))stamp(z.n.split(' ·')[0],z.p,false)
}
m.on('moveend',drawNames)
function overview(){
 if(region===1)m.setView([-35.831,150.191],14)
 else if(region===2)m.setView([-35.046,150.708],11.75)
 else m.fitBounds([[-36.38,150.05],[-34.81,150.85]],{padding:[34,36]})
}
function draw(){
 layer.clearLayers()
 let seen=new Set()
 for(const z of visible){
  let color=colors[z.k],shape
  if(z.g){
   for(const [c,w] of [['#fff',8],[color,5]]){
    shape=(z.g[0]?L.polygon:L.polyline)(z.g[1],{color:c,weight:w,fillOpacity:.23,interactive:w===5}).addTo(layer)
   }
  }
  if(!z.g||m.getZoom()<12){
   if(seen.has(String(z.p)))continue
   seen.add(String(z.p))
   const mixed=!filter&&new Set(group(z).map(v=>v.k)).size>1
   shape=L.circleMarker(z.p,{radius:m.getZoom()<10?4:8,weight:2,color:'#fff',fillColor:mixed?'#263949':color,fillOpacity:1}).addTo(layer)
  }
  shape.on('click',()=>show(z))
 }
 drawNames()
}
m.on('zoomend',draw)
m.on('dragend',()=>{if(!selected&&!$('sheet').classList.contains('detail'))browse()})
function browse(){
 selected=null
 $('sheet').classList.remove('detail')
 const q=$('q').value.toLowerCase().trim()
 visible=zones.filter(z=>(!region||area(z)===regions[region])&&(!filter||filter===z.k)&&(!saved||favs.includes(key(z)))&&[z.n,z.a,z.d,area(z),z.n.replace(/[^a-z ]/gi,'')].join(' ').toLowerCase().includes(q))
 visible.sort((a,b)=>m.getCenter().distanceTo(a.p)-m.getCenter().distanceTo(b.p))
 $('saved').textContent=saved?'♥ Saved':'♡ Saved'
 $('regions').innerHTML=regions.map((r,i)=>'<button aria-pressed="'+(region===i)+'" onclick="switchTo('+i+')">'+r+'</button>').join('')
 $('filters').innerHTML=['',...Object.keys(labels)].map((k,i)=>'<button aria-pressed="'+(filter===k)+'" onclick="choose('+i+')">'+(k?dot(k)+labels[k]:'All')+'</button>').join('')
 $('hint').innerHTML='<b>'+regions[region]+'</b> · Offline<small>Dark pins combine rules</small>'
 $('list').innerHTML='<small id=count>'+visible.length+' records · '+(visible.length?'Select a section for rules':'Try another name or filter')+'</small>'+visible.map((z,i)=>'<button class=row onclick="show(visible['+i+'])">'+dot(z.k)+'<span>'+esc(z.n)+'<small>'+labels[z.k]+' · '+area(z)+'</small></span></button>').join('')
 $('list').scrollTop=0
 draw()
}
function choose(i){filter=['',...Object.keys(labels)][i];browse();$('filters').children[i].scrollIntoView({block:'nearest',inline:'nearest'})}
function switchTo(i){region=i;filter='';saved=false;$('q').value='';$('sheet').classList.remove('large');overview();browse()}
function show(z){
 selected=z
 $('sheet').classList.add('detail')
 $('sheet').classList.remove('large')
 $('hint').innerHTML='<b>'+esc(z.n)+'</b><small>'+(z.g?'Council geometry':'Approximate location only')+'</small>'
 if(z.g)m.fitBounds(z.g[1],{padding:[42,50],maxZoom:16})
 else m.setView(z.p,13)
 visible=zones.filter(v=>area(z)===area(v));draw()
 let html='<div class=bar><h2>'+esc(z.n)+'</h2><button id=heart aria-label="Save section">'+(favs.includes(key(z))?'♥':'♡')+'</button></div><small>'+area(z)+' · '+(z.g?'Council layer':'Area pin, not a boundary')+'</small>'
 if(z.s==='M'&&statusAt(z)==='U')html+='<strong>Restriction needs a fresh check.</strong>';
 if(z.page)html+='<button style="color:var(--accent);padding:0" onclick="guide('+z.page+')">View council map ↗</button>'
 for(const v of [z,...group(z).filter(x=>x!==z)]){
  let time=v.k==='Y'?(v.s==='E'?'Nov–Apr · No dogs 9 am–5 pm. Off-leash outside those hours. May–Oct · Off-leash all day.':v.n.includes('Narrawallee')?'Daylight saving · Off-leash 4 pm–8 am. Standard time · Off-leash all day. Otherwise on-leash.':'Oct–Apr · Off-leash 4 pm–8 am. May–Sep · 3 pm–10 am. Otherwise on-leash.'):''
  html+='<article>'+(v===z?'':'<strong>'+esc(v.n)+'</strong><br>')+dot(v.k)+'<b>'+labels[v.k]+'</b>'+(time?' · <span data-clock="'+zones.indexOf(v)+'"></span>':'')+'<p>'+esc(v.d)+'</p>'+(time&&v.s!=='E'?'<p>'+time+'</p>':'')+'</article>'
 }
 $('list').innerHTML=html+'<article><small>19 Dec 2026 snapshot · Check signs and nesting closures. No live updates. Keep your dog under effective control.</small><a href="'+sources[z.s]+'">Official guidance (online) ↗</a></article>'
 $('list').scrollTop=0
 $('heart').onclick=()=>{const k=key(z);favs=favs.includes(k)?favs.filter(v=>v!==k):[...favs,k];try{localStorage.coastFavs=JSON.stringify(favs)}catch{}$('heart').textContent=favs.includes(k)?'♥':'♡'}
 clock()
}
function clock(){document.querySelectorAll('[data-clock]').forEach(el=>el.textContent=labels[statusAt(zones[+el.dataset.clock])]+' now (Sydney)')}
setInterval(clock,15000);document.addEventListener('visibilitychange',clock)
function guide(i){$('photo').onerror=()=>{$('viewer').close();$('hint').textContent='Guide image missing. See the official link.'};$('photo').src='maps/'+i+'.jpg';$('photo').style.width='';$('viewer').showModal();$('viewer').scrollTo(0,0)}
$('zoomMap').onclick=()=>$('photo').style.width=$('photo').style.width?'':'1150px'
$('closeMap').onclick=()=>$('viewer').close()
$('back').onclick=browse
$('saved').onclick=()=>{saved=!saved;browse()}
$('q').oninput=()=>{browse();if(visible.length)m.fitBounds(visible.map(v=>v.p),{padding:[45,55],maxZoom:14});else if(!$('q').value)overview()}
$('q').onfocus=()=>$('sheet').classList.add('large')
$('expand').onclick=()=>$('sheet').classList.toggle('large')
$('plus').onclick=()=>m.zoomIn()
$('minus').onclick=()=>m.zoomOut()
$('home').onclick=()=>switchTo(region)
$('loc').onclick=()=>m.locate({timeout:12000,enableHighAccuracy:true})
m.on('locationfound',e=>{if(gps)m.removeLayer(gps);gps=L.circleMarker(e.latlng,{radius:9,color:'white',fillColor:'#007aff',fillOpacity:1}).addTo(m);m.setView(e.latlng,15);browse()})
m.on('locationerror',()=>$('hint').textContent='Location unavailable. Search by name.')
$('info').onclick=()=>{
 $('sheet').classList.add('detail','large')
 $('list').innerHTML='<h2>About this map</h2><article>South Coast combines two council areas and nearby Jervis Bay park sites. Offline snapshot • 19 Dec 2026. Check signs before entering. Grey means unverified. Dark pins group different rules. A pin never defines a legal boundary.</article><article>Eurobodalla lines and polygons come from Council. Shoalhaven pins are approximate. Open the local council diagrams for street access and limits. No live closures, satellite imagery or routing.</article><article>Hydrography and shoreline adapted from NSW DCS Spatial Services, NSW Water Theme (CC BY 4.0). Land adapted from ABS ASGS 2025 LGA boundaries (CC BY 4.0). Some place names from GeoNames (CC BY 4.0). Leaflet 1.9.4. Links require internet.<a href="'+sources.E+'">Eurobodalla Council</a><a href="'+council+'">Shoalhaven City Council</a><a href="'+sources.P+'">Parks Australia</a><a href="'+sources.N+'">NSW National Parks</a></article>'
 $('list').scrollTop=0
}
const hash=location.hash.slice(1)
switchTo(hash==='eurobodalla'?1:hash==='shoalhaven'?2:0)
