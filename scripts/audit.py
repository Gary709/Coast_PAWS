import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
zones=json.loads((root/'dist/zones.json').read_text())
records=[z for z in zones if z.get('reviewed')]
assert len(records)==55
park='https://www.nationalparks.nsw.gov.au/visit-a-park/parks/'
links=dict(EA='eurobodalla-national-park',T='murramarang-national-park',EC='cullendulla-creek-nature-reserve',CI='comerong-island-nature-reserve',F='meroo-national-park',AA='murramarang-aboriginal-area',NC='narrawallee-creek-nature-reserve',CN='conjola-national-park')
e='https://www.esc.nsw.gov.au/residents/pets/dog-friendly-beaches-and-areas'
s='https://doc.shoalhaven.nsw.gov.au/LinkGeneratorAPI/record/8901006/preview_latest_final_version_pdf'
guide='https://doc.shoalhaven.nsw.gov.au/Displaydoc.aspx?Record=D23/449915'
policy='https://doc.shoalhaven.nsw.gov.au/displaydoc.aspx?record=POL23/69#page=5'
p='https://parksaustralia.gov.au/news/booderee-national-park-vertebrate-pest-1080-and-canid-pest-ejector-cpe-program/'
rows=['# Review of the 55 previously unclassified entries','', '19 December 2026 · Pet dogs only. All 55 names were compared with the relevant council designations. A place listing locates a destination and does not establish dog access. Blue indicates the conditional rule in sections 3.5–3.7 on public council land. Park restrictions apply inside the managed area only. Red does not automatically extend to the entire beach. Shorebird closures and local signs take priority.','', 'The review found 23 entries with a prohibition on the relevant section or managed approach, 25 conditional defaults and 7 unresolved whole-site rules. The [NPWS estate](https://mapprod.environment.nsw.gov.au/arcgis/rest/services/EDP/Estate/MapServer/0) was checked separately. [Guide page 7]('+guide+'#page=7) identifies nesting sites. Diagram pages below are PDF indices. Geometry is illustrative except for the original Eurobodalla council layer.','', '| Location | Finding | Scope and limitations | Evidence |','|---|---|---|---|']
for z in sorted(records,key=lambda x:x['n']):
 code=z['s']
 refs=['[Council]('+(e if code.startswith('E') else s)+')']
 if z['page']:refs.append('[Map]('+guide+'#page='+str(z['page'])+')')
 if code in links: refs.append('[Park]('+park+links[code]+'/visitor-info)')
 if code=='P':refs.append('[Parks Australia]('+p+')')
 if code in ['U','C']:refs.append('[Policy]('+policy+')')
 if z.get('place'):refs.append('[Place]('+z['place']+')')
 status=dict(R='Restricted section',U='Check access',B='Lead by default')[z['k']]
 rows.append('| '+' | '.join([z['n'],status,z['d'],' · '.join(refs)])+' |')
(root/'Review-55.md').write_text('\n'.join(rows)+'\n')
