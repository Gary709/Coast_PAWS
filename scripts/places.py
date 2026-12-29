"""Build offline place labels from GeoNames AU.zip (CC BY 4.0)."""
import json, sys, zipfile, math
from pathlib import Path

dist = Path(__file__).resolve().parents[1] / 'dist'
points = [z['p'] for z in json.loads((dist/'zones.json').read_text())]
names = {}
with zipfile.ZipFile(sys.argv[1]).open('AU.txt') as source:
    for line in source:
        row = line.decode().split('\t')
        if row[10]=='07' or row[7] not in ('PPLA', 'PPLA2', 'PPL', 'PPLX', 'BAY'):
            continue
        name, lat, lng, pop = row[1], float(row[4]), float(row[5]), int(row[14])
        if not (-37.505 < lat < -32.63 and 149.58 < lng < 152.36):
            continue
        scale = 111 * math.cos(math.radians(lat))
        km = min(math.hypot((lat-y)*111, (lng-x)*scale) for y,x in points)
        if km > 30 or (row[7]=='BAY' and km > 10):
            continue
        zoom = 10 if pop>=20000 else 11 if pop>=7000 else 12 if pop>=1000 else 13 if pop else 14
        # Deduplicate locality and bay centroids, keeping separate namesakes along the coast.
        same = names.setdefault(name, [])
        if not any(math.hypot((lat-y)*111,(lng-x)*scale)<8 for _,y,x,_ in same):
            same.append([name,lat,lng,zoom])
places = sorted((p for group in names.values() for p in group), key=lambda p:(p[3],p[0]))
(dist/'places.js').write_text('// GeoNames AU, CC BY 4.0. See README.md\nconst coastalPlaces='+json.dumps(places,separators=(',',':'))+'\n')
print(len(places), 'place labels')
