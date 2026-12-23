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
        if z.get('more'):ref+=' · [Additional source]('+z['more']+')'
        lines.append('| '+' | '.join([z['n'],status[z['k']],z['d'],ref])+' |')
(root/'North.md').write_text('\n'.join(lines)+'\n')

sydney = [z for z in entries if z.get('sydney')]
report = [
    '# Sydney and Botany Bay',
    '',
    '23 December 2026 • Selected sites. A record can represent a beach section, approach or adjoining reserve. The geometry is indicative. No colour, grey or missing information never grants access. Always check signs and temporary exclusions.',
    '',
    'The [current Bayside listing](https://www.bayside.nsw.gov.au/services/pets-animals/leash-areas) gives 24-hour access inside Gates 60–61. The historical map is used only to identify the entry paths. At Silver Beach, count groynes from the western end and check the sign beside Bonna Point boat ramp. Port sites remain unverified. Reserve permissions do not imply permission to enter nearby water.',
    '',
    'Beach and path outlines are adapted from [OpenStreetMap](https://www.openstreetmap.org/copyright). Reference positions include GeoNames. Public holiday handling uses the [NSW calendar](https://www.nsw.gov.au/about-nsw/public-holidays) through 2027.',
]
for heading, items in [('Botany Bay', [z for z in sydney if z.get('botany')]), ('Other Sydney sites', [z for z in sydney if not z.get('botany')])]:
    report.extend(['','## '+heading,'',f"{len(items)} records including {sum(z['k']=='U' for z in items)} awaiting confirmation.",'', '| Group | Section | Rule | Details | Source |','|---|---|---|---|---|'])
    for z in sorted(items,key=lambda v:(v['region'],v['n'])):
        ref='[Agency]('+z['url']+')'
        if z.get('more'):ref+=' · [Reference]('+z['more']+')'
        report.append('| '+' | '.join([z['region'],z['n'],status[z['k']],z['d'],ref])+' |')
(root/'Sydney.md').write_text('\n'.join(report)+'\n')
