// Tile requests are made only for the active online layer. The local atlas stays underneath.
function setupLayers(map,style){
 const panes={raster:310,streetLines:340,streetText:380}
 for(const [name,z] of Object.entries(panes)){
  const p=map.createPane(name);p.style.zIndex=z;p.style.pointerEvents='none'
 }
 const roadCanvas=L.canvas({pane:'streetLines',padding:.25})
 const roads=L.layerGroup().addTo(map),letters=L.layerGroup().addTo(map)
 let mode='',tiles,errors=0
 // Index road bounds once. Only scan cells touching the visible map.
 const grid=new Map(),cell=n=>Math.floor(n*40)
 function cells(s,n,w,e,visit){
  for(let y=cell(s);y<=cell(n);y++)for(let x=cell(w);x<=cell(e);x++)visit(y*20000+x)
 }
 function nearby(b){
  if(!grid.size)for(const road of streetData){
   const [,,s,n,w,e]=road
   cells(s,n,w,e,id=>{
    if(!grid.has(id))grid.set(id,[])
    grid.get(id).push(road)
   })
  }
  const hits=new Set()
  cells(b.getSouth(),b.getNorth(),b.getWest(),b.getEast(),id=>{
   for(const road of grid.get(id)||[])hits.add(road)
  })
  return hits
 }
 let frame
 function render(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;paintRoads()})
 }
 function paintRoads(){
  roads.clearLayers();letters.clearLayers()
  const z=map.getZoom()
  if(z<12||mode==='Road'&&!errors)return
  const b=map.getBounds().pad(.1)
  const occupied=[],used=new Set(),groups=[[],[]]
  for(const [name,major,s,n,w,e,path] of nearby(b)){
   if(n<b.getSouth()||s>b.getNorth()||e<b.getWest()||w>b.getEast()||z<13&&!major)continue
   groups[major?1:0].push(path)
   if(used.has(name)||!name||z<14&&!major)continue
   let best
   for(let j=1;j<path.length;j++){
    let a=map.latLngToContainerPoint(path[j-1]),v=map.latLngToContainerPoint(path[j])
    const len=v.distanceTo(a),c=a.add(v).divideBy(2)
    if(len<30||c.x<45||c.y<65||c.x>map.getSize().x-55||c.y>map.getSize().y-48)continue
    if(!best||len>best.len)best={len,c,rot:Math.atan2(v.y-a.y,v.x-a.x)*180/Math.PI}
   }
   if(!best||occupied.some(pt=>pt.distanceTo(best.c)<92))continue
   occupied.push(best.c);used.add(name)
   const angle=(best.rot+270)%180-90
   const text=document.createElement('span')
   text.textContent=name.replace(/ Street$/,' St').replace(/ Road$/,' Rd').replace(/ Avenue$/,' Ave').replace(/ Drive$/,' Dr')
   text.style.transform='translate(-50%,-50%) rotate('+angle+'deg)'
   L.marker(map.containerPointToLatLng(best.c),{pane:'streetText',keyboard:false,interactive:false,icon:L.divIcon({className:'roadName',html:text,iconSize:[0,0]})}).addTo(letters)
  }
  groups.forEach((paths,major)=>{
   if(!paths.length)return
   const style={renderer:roadCanvas,pane:'streetLines',interactive:false}
   const width=(z>=16?3:1.6)+major
   L.polyline(paths,{...style,color:'#36404d',weight:width+1.6,opacity:.4}).addTo(roads)
   L.polyline(paths,{...style,color:major?'#ffdf9a':'#fff',weight:width,opacity:mode==='Satellite'?.72:1}).addTo(roads)
  })
 }
 function change(next){
  if(tiles)map.removeLayer(tiles)
  mode=next;errors=0
  document.querySelectorAll('#bases button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===mode)))
  const credit=document.getElementById('credit')
  credit.textContent='© OpenStreetMap contributors · NSW DCS · ABS'+(next==='Satellite'?' · © Airbus DS 2025 / DCCEEW':'')
  document.getElementById('notice').textContent=''
  if(next!=='Offline'){
   const url=next==='Satellite'?'https://portal.spatial.nsw.gov.au/aid/tile/rest/services/NSWWebImagery/MapServer':'https://maps.six.nsw.gov.au/arcgis/rest/services/public/NSW_Base_Map/MapServer'
   const current=L.tileLayer(url+'/tile/{z}/{y}/{x}',{pane:'raster',maxZoom:19,maxNativeZoom:18,updateWhenIdle:true,keepBuffer:1})
   tiles=current
   current.on('tileerror',()=>{if(tiles===current&&++errors===1){document.getElementById('notice').textContent='Tiles unavailable · local layer shown';render()}})
   current.addTo(map)
  }else tiles=null
  render()
 }
 document.querySelectorAll('#bases button').forEach(b=>b.onclick=()=>change(b.textContent))
 map.on('moveend',render)
 change(style==='offline'?'Offline':style==='road'?'Road':navigator.onLine?'Satellite':'Offline')
 window.addEventListener('offline',()=>change('Offline'))
}
