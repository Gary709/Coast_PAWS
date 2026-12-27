"""Rebuild the northern coverage checklist from the bundled records."""
import json
from collections import Counter
from pathlib import Path
root = Path(__file__).resolve().parents[1]
entries = [v for v in json.loads((root/'dist/zones.json').read_text()) if v.get('region')]
status = dict(D='Private park', U='Unverified', B='Lead', G='Off-leash', Y='Timed', R='No dogs')
counts = Counter(v['k'] for v in entries)
lines = [
    '# Coastal extension to Anna Bay',
    '',
    '28 December 2026 • '+str(len(entries))+' records • '+', '.join(f'{counts[k]} {name.lower()}' for k,name in status.items()),
    '',
    'This pilot covers selected sites. One beach may contain several records. Regions are navigation groups and include neighbouring park land. Lines and filled areas are approximate OSM features, clipped by hand using local landmarks. They are not surveyed boundaries. Patrol buffers and closures are not mapped live. Check posted signs before entering.',
    '',
    'Grey entries need confirmation. Six Central Coast sites with a listed dog-friendly area still lack confirmed limits. Their grey outlines do not describe permitted areas. Their links are starting points for review and may describe only general council rules. Central Coast search hints also use a [visitor guide](https://www.travelnuity.com/dog-friendly-beaches-central-coast/) and do not establish permission. The [Mona Vale project](https://yoursay.northernbeaches.nsw.gov.au/proposed-dog-off-leash-areas/project-history) describes trial landmarks. At Redhead, Council brochure page 8 colours the area between creeks red while the text says on lead. This segment stays grey.',
    '',
    'Times use Australia/Sydney. Check sunrise, holidays and special events manually. During the September school holiday changeover the app withholds ambiguous Wollongong afternoon results. Mona Vale returns to unknown after the trial. Birubi time results apply only within the signed Council zone, outside patrol buffers.',
]
for region in dict.fromkeys(z['region'] for z in entries):
    lines.extend(['','## '+region,'','| Section | Status | Guidance | Reference |','|---|---|---|---|'])
    for z in entries:
        if z['region']!=region:continue
        ref='[Source]('+z['url']+')'
        if z.get('more'):ref+=' · [Additional source]('+z['more']+')'
        lines.append('| '+' | '.join([z['n'],('Lead where permitted' if z.get('conditional') else ('Area listed · limits unknown' if z.get('partial') else status[z['k']])),z['d'],ref])+' |')
(root/'North.md').write_text('\n'.join(lines)+'\n')

sydney = [z for z in entries if z.get('sydney')]
report = [
    '# Greater Sydney',
    '',
    '23 December 2026 • Selected sites. A record can represent a beach section, approach or adjoining reserve. The geometry is indicative. No colour, grey or missing information never grants access. Always check signs and temporary exclusions.',
    '',
    'The [current Bayside listing](https://www.bayside.nsw.gov.au/services/pets-animals/leash-areas) gives 24-hour access inside Gates 60–61. The historical map is used only to identify the entry paths. At Silver Beach, count groynes from the western end and check the sign beside Bonna Point boat ramp. The protected estuary shore is closed to public entry. Foreshore Beach remains unverified. Reserve permissions do not imply permission to enter nearby water.',
    '',
    'Beach and path outlines are adapted from [OpenStreetMap](https://www.openstreetmap.org/copyright). Reference positions include GeoNames. Public holiday handling uses the [NSW calendar](https://www.nsw.gov.au/about-nsw/public-holidays) through 2027.',
]
for heading, items in [('Botany Bay', [z for z in sydney if z.get('botany')]), ('Other Greater Sydney sites', [z for z in sydney if not z.get('botany')])]:
    report.extend(['','## '+heading,'',f"{len(items)} records including {sum(z['k']=='U' for z in items)} awaiting confirmation.",'', '| Group | Section | Rule | Details | Source |','|---|---|---|---|---|'])
    for z in sorted(items,key=lambda v:(v['region'],v['n'])):
        ref='[Source]('+z['url']+')'
        if z.get('more'):ref+=' · [Reference]('+z['more']+')'
        report.append('| '+' | '.join([z['region'],z['n'],('Lead where permitted' if z.get('conditional') else status[z['k']]),z['d'],ref])+' |')
report.extend(['', '### Kyeemagh boundary check'+' · 24 December 2026\n\n[Current rules](https://www.bayside.nsw.gov.au/services/pets-animals/leash-areas) govern hours. The [Council map](https://www.google.com/maps/d/viewer?mid=1z-Y5nVQp0lCvaBcKiBBRzGmbpRVSWyQ) supplies a point (-33.9495982, 151.1672116), not a surveyed polygon. The [access diagram, page 2](https://www.bayside.nsw.gov.au/sites/default/files/2021-10/Off%20Leash%20Dog%20Area%20-%20Lady%20Robinsons%20Beach.pdf#page=2) shows the two paths, sand and prohibited flanks. Its hours are outdated.\n\nThe estimate uses the beach ends of OpenStreetMap footways from entries 060/061, the back of the sand and the visible waterline in NSW DCS Web Imagery (z18, x241147–241149, y157381). The lateral edges are interpolated. Tides move the shoreline. No offshore entitlement, park extension or survey precision is implied.'])
(root/'Sydney.md').write_text('\n'.join(report)+'\n')

prior = [z for z in sydney if z.get('review25')]
review = [
    '# Greater Sydney • 25 records reviewed',
    '',
    'The 25 previously unclassified sites were checked against published rules, site records and NSW park boundaries. Of these, 19 have a restricted section, one has an off-leash reserve, one has conditional lead guidance and one is a private park with its own admission rules. Three remain unconfirmed. A restriction never implies permission beyond its boundary.',
    '',
    'For Queens, Hermit, Tingara and Flat Rock, red covers only the overlap between the approximate beach and [NSW park estate](https://mapprod.environment.nsw.gov.au/arcgis/rest/services/EDP/Estate/MapServer/0). The unmarked sand has no separate permission. Beach outlines are from [OpenStreetMap](https://www.openstreetmap.org/copyright). The map does not track the tide.',
    '',
    '| Site | Finding | Scope | Evidence |','|---|---|---|---|'
]
for z in sorted(prior,key=lambda v:(v['k']!='U',v['n'])):
    ref='[Source]('+z['url']+')'
    if z.get('more'):ref+=' · [Reference]('+z['more']+')'
    label='Lead where permitted' if z.get('conditional') else status[z['k']]
    review.append('| '+' | '.join([z['n'],label,z['d'],ref])+' |')
review.extend(['','## Draft enquiries • not sent','',
    '### Foreshore Beach',
    '',
    '[NSW Ports](https://www.nswports.com.au/contact) and [Bayside Council](https://www.bayside.nsw.gov.au/contact-us)',
    '',
    'Could you confirm who manages Foreshore Beach between Sydney Airport and the Port Botany boat ramp, near −33.95561, 151.19568? Are pet dogs permitted on lead on the sand itself, or only on the adjoining path? A photograph of the current entry sign or a map of the limits and hours would help resolve conflicting guidance.',
    '',
    '### Seven Shillings Beach',
    '',
    '[Woollahra Council](https://www.woollahra.nsw.gov.au/Council/Contact-Us)',
    '',
    'Could you confirm the pet dog rules on the tidal sand at Seven Shillings Beach, near −33.87107, 151.24890, beyond Murray Rose Pool and Blackburn Gardens? Does the pool prohibition extend along the entire beach? Please identify any public dog access route and the limits of any permitted area.',
    '',
    '### Secret Cove',
    '',
    '[North Sydney Council](https://www.northsydney.nsw.gov.au/council/contact-council)',
    '',
    'Is the small pocket of sand west of Neutral Bay wharf, near −33.84167, 151.21811, publicly accessible and managed as a Council reserve? Does the Hayes Street Beach off-leash designation extend there? Please confirm the legal public approach and any restrictions above or below high water.'
])
(root/'Greater-Sydney-25.md').write_text('\n'.join(review)+'\n')
