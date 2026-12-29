# Coast Paws · NSW coast to Anna Bay

English iPhone and browser demo. South Coast snapshot reviewed 19 December 2026. Northern extension reviewed 23 December 2026. South Coast combines Eurobodalla and Shoalhaven and nearby Jervis Bay sites. Pet dogs only. Local signs and current closures take priority.

## Explore

Open `dist/index.html` or run `python3 -m http.server 8080 --directory dist`. Append `#central`, `#central-offline`, `#northentrance`, `#northentrance-offline`, `#botany`, `#botany-offline`, `#silver-road`, `#kyeemagh`, `#sydney`, `#anna`, `#anna-road`, `#anna-offline`, `#southcoast`, `#callala`, `#narrawallee`, `#narrawallee-road`, `#narrawallee-offline`, `#eurobodalla` or `#shoalhaven` for a demo. Tap a section to inspect its rule and nearby sections. Zoom in to see street and beach names. Saved items use local storage.

Satellite and Road request individual NSW map tiles when online. Local vectors remain under the tiles. Offline switches off the tile layer and uses bundled geography, road names, rules and Sydney time calculations. No API key or application server is needed. Online maps disclose the requested map area to the tile provider. GPS needs permission and reception. Guidance links need a connection. No live closure feed.

Open CoastPaws.xcodeproj in Xcode, choose CoastPaws and an iPhone simulator, then Run. For a physical device choose a signing team and a unique bundle ID. SwiftUI hosts the local atlas in WKWebView. Simulator arguments accept the above view names without the hash.

## Rule changes

Use Rule changes in the beach list to filter the current area and saved sites. Open a section to read its dated comparison, then follow the linked notice for details. Try `#kutti-offline` or `#changes`. Seven locations have history in this edition. The rest have no recorded changes in this dataset. This is an offline inbox, with no background fetching or push notifications. Changes arrive in a new app or data build.

In dist/zones.json, prepend a changes entry for each verified update. Supply a unique stable id, date including precision or announcement qualifier, before, after, source URL and optional archive, note and until (last valid Sydney day as YYYYMMDD). Update the current rule and schedule separately. Read IDs are local to the device and fall back to memory when storage is unavailable. The historical notice remains readable when marked read.

## Coverage

The combined pilot has 605 records including 597 mapped sections and 23,015 road segments. Regions focus the camera and narrow the list. Pan anywhere to see all mapped regions. Search across regions, then tap a result or press Search to fit matches. Try Botany Bay or off-leash Sydney. [Northern checklist](North.md) covers 277 records across 8 regional groups, including 21 awaiting clarification. Every northern shape is indicative. The map does not cover every beach or show every restriction. Offline land north of Gerroa uses a simplified mainland coastline with selected waterways in Sydney and limited island coverage. Roads are a coastal subset.

## Greater Sydney

Greater Sydney groups 146 records, including three outstanding site checks. Botany Bay is a searchable subset of 25 including one outstanding port site. See the [25-site review](Greater-Sydney-25.md). No double counting. Primary beach access is shown separately from lead-only approaches. See [Sydney and Botany Bay checklist](Sydney.md). Names and regional groups support discovery rather than statutory jurisdiction. Zoom in to view adjacent restrictions. Overview symbols can cover short neighbouring sections.

Rebuild the checklists with `python3 scripts/north.py`. The app uses statewide [NSW public holidays](https://www.nsw.gov.au/about-nsw/public-holidays) through 2027 excluding the bank-only holiday. Recheck annual dates, schedule exceptions, trial decisions and closures before publication. Unresolved times return an unknown status.

## South Coast

The [Sapphire Coast register](Sapphire-Coast.md) adds 82 sections from Wallaga Lake to the NSW border. Search Merimbula, Eden or the wider South Coast.

[Individual review of all 55 prior unknowns](Review-55.md) includes links to council schedules, site descriptions and park guidance. 23 have restrictions on the relevant section or managed approach, 25 use the conditional public-area lead rule, and 7 remain unresolved. Of the 55, 54 have a drawn area or line. Kingston Place is shown near the mapped Tomaga River Beach zone without asserting a separate Kingston Beach boundary.

The original South Coast group contains 246 entries, including reserves and separate sections of the same beach. 238 have geometry. The remaining 8 are reference locations without verified extents. The 100 original Eurobodalla geometries are from Council. Additional geometry is indicative, based on beach outlines, shorelines, roads, park intersections and interpretation of council diagrams. Some shapes cover only a path, an approach or part of a reserve. Never use a phone position or the edge of a drawn polygon as a legal boundary. The southern Hyams shoreline is an additional unresolved entry split out during this review.

Green indicates off-leash areas, yellow scheduled access, red restrictions, blue lead requirements. Dashed blue is conditional on public council management. Purple marks private park conditions. Grey means unresolved or a reference location. Uncoloured areas do not imply access. Shorebird fencing, bathing exclusions, events, temporary closures, private property and park restrictions take priority.

## Maintain the snapshot

The public repository includes rules, vectors and street data. Optional council diagrams are excluded from public redistribution. For a personal build using the 17 guide pages, use a Python virtual environment and run the first two commands. A changed PDF fails the checksum so page references can be reviewed.

```sh
python3 -m pip install pymupdf
bash scripts/guide.sh
python3 scripts/audit.py
python3 scripts/north.py
python3 scripts/pack.py CoastPaws.html
node scripts/test.cjs
```

The last four commands work without PyMuPDF. Keep the existing land array in data.js. Edit dist/zones.json and repack. Fields n, a, d and p hold display name, search aliases, rule and representative latitude/longitude. Field g holds a polygon flag and one or more paths. Fields s, page, place, method and group identify sources, PDF index, extra evidence, drawing method and nearby sections. Southern source URLs are in dist/app.js. Northern records include url, region and optional rule and more fields. Tests verify coordinate ranges, counts, selected splits, street coverage, data consistency and 32 schedule cases. They cannot establish on-site conditions.

## Sources and attribution

- [Eurobodalla Council](https://www.esc.nsw.gov.au/residents/pets/dog-friendly-beaches-and-areas) and its [KML](https://www.google.com/maps/d/kml?mid=1lOmOYcDPhekX_YHtqbkn6WdGjPWHyEzi&forcekml=1) supply 81 lines and 19 polygons.
- [Shoalhaven policy §§3.5–3.7](https://doc.shoalhaven.nsw.gov.au/displaydoc.aspx?record=POL23/69#page=5), [November schedule](https://doc.shoalhaven.nsw.gov.au/LinkGeneratorAPI/record/8901006/preview_latest_final_version_pdf), [guide](https://doc.shoalhaven.nsw.gov.au/Displaydoc.aspx?Record=D23/449915), [Narrawallee Figure 2](https://doc.shoalhaven.nsw.gov.au/LinkGeneratorAPI/record/10520151/preview_latest_final_version_pdf#page=15), [Monument Beach closure](https://www.shoalhaven.nsw.gov.au/News-and-feedback/News-and-media/News/Hooded-Dotterel-protection-prompts-dog-restrictions-at-Monument-Beach). Review Monument in March 2027. [100 Beach Challenge](https://www.shoalhaven.com/100-beach-challenge/) provides place references only.
- [NSW park estate](https://mapprod.environment.nsw.gov.au/arcgis/rest/services/EDP/Estate/MapServer/0), [NSW National Parks](https://www.nationalparks.nsw.gov.au/visit-a-park/parks/jervis-bay-national-park/visitor-info), [Parks Australia](https://parksaustralia.gov.au/news/booderee-national-park-vertebrate-pest-1080-and-canid-pest-ejector-cpe-program/), [Defence](https://www.defence.gov.au/sites/default/files/2022-12/beecroft-brochure.pdf#page=4).
- Roads, northern coastline in water.js and beach footprints adapted from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via [Geofabrik NSW](https://download.geofabrik.de/australia-oceania/australia/new-south-wales/). OSM-derived geography in streets.js, water.js (northernLand and harbourWater) and zones.json is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Separate council guidance and third-party material retain their own terms. Four Greater Sydney beach shapes are clipped to the NSW NPWS estate. See the review for the limits of those intersections.
- Land adapted from [ABS ASGS 2025](https://geo.abs.gov.au/arcgis/rest/services/ASGS2025/LGA/FeatureServer/0), water and shoreline from [NSW DCS Spatial Services](https://portal.spatial.nsw.gov.au/server/rest/services/NSW_Water_Theme/FeatureServer), selected place names from [GeoNames](https://www.geonames.org/), regional subsets under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Online [NSW Imagery Basemap](https://portal.spatial.nsw.gov.au/client/services?id=c04ce33be7a04a7884f786f5beb20b19) includes © Airbus DS 2025 via DCCEEW. [NSW Base Map](https://maps.six.nsw.gov.au/arcgis/rest/services/public/NSW_Base_Map/MapServer) © Department of Customer Service. No imagery tiles are bundled. See dist/Leaflet-LICENSE.txt for Leaflet 1.9.4.

## Search and local sponsorship

Search is offline. Type two or more characters for place and beach suggestions. Longer queries allow a one-character error. Select a locality for nearby sections or a beach for its matching sections. Nearby search expands from 5 km to at most 31 km around a locality centre. Distances are straight lines to section markers, so results can lie across water. Twin names may share a result. Rebuild the local index with `python3 scripts/places.py AU.zip` using the [GeoNames Australia extract](https://download.geonames.org/export/dump/AU.zip) and then run the pack script. Place names, aliases, rules and status phrases are indexed locally. Exact place names rank first. The map retains surrounding safety information when searching. The list renders 32 entries at a time.

The default placement list in `dist/sponsors.js` is empty. Add only approved offers as objects with `name`, `description`, an HTTPS `url` and `terms` (an array of exact search phrases). Rebuild with the usual pack command. One explicitly labelled Sponsored card may appear above matching search results, separate from Council rules. No impressions, location or search history are sent to advertisers. External links require connectivity.

The [Central Coast audit](Central-Coast.md) splits 22 former unknowns into 42 sections. Three transition sections remain grey. Across the atlas, 31 records still need clarification. Tap a landmark on a dog beach to zoom to its approximate location. Follow the signs on site.
