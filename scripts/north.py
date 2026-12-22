"""Rebuild the northern coverage checklist from the bundled records."""
import json
from collections import Counter
from pathlib import Path
root = Path(__file__).resolve().parents[1]
entries = [v for v in json.loads((root/'dist/zones.json').read_text()) if v.get('region')]
status = dict(U='Unverified', B='Lead', G='Off-leash', Y='Timed', R='No dogs')
counts = Counter(v['k'] for v in entries)
lines = [
    '# Coastal extension to Anna Bay',
    '',
    '23 December 2026 • '+str(len(entries))+' records • '+', '.join(f'{counts[k]} {name.lower()}' for k,name in status.items()),
    '',
    'This pilot covers selected sites. One beach may contain several records. Regions are navigation groups and include neighbouring park land. Lines and filled areas are approximate OSM features, clipped by hand using local landmarks. They are not surveyed boundaries. Patrol buffers and closures are not mapped live. Check posted signs before entering.',
    '',
    'Grey entries need confirmation. Their links are starting points for review and may describe only general council rules. Central Coast search hints also use a [visitor guide](https://www.travelnuity.com/dog-friendly-beaches-central-coast/) and do not establish permission. The [Mona Vale project](https://yoursay.northernbeaches.nsw.gov.au/proposed-dog-off-leash-areas/project-history) describes trial landmarks. At Redhead, Council brochure page 8 colours the area between creeks red while the text says on lead. This segment stays grey.',
    '',
    'Times use Australia/Sydney. Check sunrise, holidays and special events manually. During the September school holiday changeover the app withholds ambiguous Wollongong afternoon results. Mona Vale returns to unknown after the trial. Birubi time results apply only within the signed Council zone, outside patrol buffers.',
]
for region in dict.fromkeys(z['region'] for z in entries):
    lines.extend(['','## '+region,'','| Section | Status | Guidance | Reference |','|---|---|---|---|'])
    for z in entries:
        if z['region']!=region:continue
        ref='[Agency]('+z['url']+')'
        if z.get('more'):ref+=' · [Seasonal rules]('+z['more']+')'
        lines.append('| '+' | '.join([z['n'],status[z['k']],z['d'],ref])+' |')
(root/'North.md').write_text('\n'.join(lines)+'\n')
