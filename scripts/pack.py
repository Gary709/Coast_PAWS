from pathlib import Path
import json,base64,sys
root=Path(__file__).resolve().parents[1]/'dist'
js=root/'data.js'
land=js.read_text().split(',land=',1)[1]
js.write_text('const zones='+json.dumps(json.loads((root/'zones.json').read_text()),ensure_ascii=False)+',land='+land)
if len(sys.argv)>1:
 html=(root/'index.html').read_text().replace('<link rel=stylesheet href=l.css>','<style>'+(root/'l.css').read_text()+'</style>')
 for name in ['l','data','water','rules','streets','layers','changes','sponsors','places','app']:
  src=(root/(name+'.js')).read_text()
  if name=='app':
   images={i.stem:'data:image/jpeg;base64,'+base64.b64encode(i.read_bytes()).decode() for i in (root/'maps').glob('*.jpg')}
   src='const embedded='+json.dumps(images)+';\n'+src.replace("'maps/'+i+'.jpg'","(embedded[i]||'maps/'+i+'.jpg')")
  html=html.replace('<script src='+name+'.js></script>','<script>'+src+'</script>')
 Path(sys.argv[1]).write_text(html)
