#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p inputs dist/maps
curl -fsSL 'https://doc.shoalhaven.nsw.gov.au/Displaydoc.aspx?Record=D23/449915' -o inputs/guide.pdf
echo '89bec9b610d3e2aa5eb64ec3efb54de3d3f8a94f1c54d4b13f41817ff27205a4  inputs/guide.pdf' | shasum -a 256 -c -
python3 - <<'PY'
import pymupdf,json
doc=pymupdf.open('inputs/guide.pdf')
for i in {z['page'] for z in json.load(open('dist/zones.json'))}-{0}:
 doc[i-1].get_pixmap(matrix=pymupdf.Matrix(3,3)).save('dist/maps/%d.jpg'%i,jpg_quality=86)
PY
