# Coast Paws for iPhone

English offline demo, 19 December 2026. South Coast combines Eurobodalla and Shoalhaven, including nearby Jervis Bay park and defence sites. It does not cover every South Coast council. For pet dogs only. Always check signs, current closures and access rights.

## Run

Open CoastPaws.xcodeproj in Xcode, select CoastPaws and run on an iPhone simulator. For a physical phone choose your signing team and a unique bundle ID. SwiftUI hosts a local WKWebView. The app reads its bundled dist folder with no map API key or network bootstrap. Favourites use local storage. GPS depends on permission and device reception. External source links need a connection.

The public repository includes vector maps and rules. To add the optional 17 Shoalhaven guide images before building, install PyMuPDF in a Python virtual environment and run the following. The guide remains Council property. The script stops on a changed document for manual review. Check redistribution terms before publication.

```sh
python3 -m pip install pymupdf
bash scripts/guide.sh
python3 scripts/pack.py CoastPaws.html
node scripts/test.cjs
```

Open dist/index.html locally or use the packed HTML. URL fragments #eurobodalla and #shoalhaven select Tomakin and Jervis Bay. For the simulator the corresponding launch arguments omit the hash.

## Coverage and evidence

234 records include beach sections, reserves, access routes, parks and directory entries. 55 are unverified. The counts do not represent unique beaches or a full survey of public access. No satellite tiles, live closures, routing or automatic updates. Map pins are approximate and some are manually placed. Never use them for boundary navigation. Dark pins group rules. Review the full text and signed limits.

* Eurobodalla has 114 records. E denotes 100 geometries (81 lines and 19 polygons) from the [council map](https://www.esc.nsw.gov.au/residents/pets/dog-friendly-beaches-and-areas), [KML](https://www.google.com/maps/d/kml?mid=1lOmOYcDPhekX_YHtqbkn6WdGjPWHyEzi&forcekml=1). Point labels were excluded. The other 14 are supplementary place entries. EU means unverified.
* The Shoalhaven view has 120 records. The [100 Beach Challenge](https://www.shoalhaven.com/100-beach-challenge/) supplies a visitor directory only. S indicates 37 council sections and related facilities based on the [November list](https://doc.shoalhaven.nsw.gov.au/LinkGeneratorAPI/record/8901006/preview_latest_final_version_pdf) and [guide](https://doc.shoalhaven.nsw.gov.au/Displaydoc.aspx?Record=D23/449915). C denotes 8 conditional applications of the [council default](https://www.shoalhaven.nsw.gov.au/Community-and-culture/Sports-and-leisure/Dog-off-leash-and-prohibited-areas), subject to management and signage. U means unverified. M is the [Monument Beach restriction](https://www.shoalhaven.nsw.gov.au/News-and-feedback/News-and-media/News/Hooded-Dotterel-protection-prompts-dog-restrictions-at-Monument-Beach), requiring review in March 2027.
* N, T, ET, EA and F refer to [NSW national parks](https://www.nationalparks.nsw.gov.au/visit-a-park/parks/jervis-bay-national-park/visitor-info), P to [Booderee](https://parksaustralia.gov.au/news/booderee-national-park-vertebrate-pest-1080-and-canid-pest-ejector-cpe-program/), D to [Beecroft](https://www.defence.gov.au/sites/default/files/2022-12/beecroft-brochure.pdf). Restrictions apply within managed areas only. Verify each site against current boundaries before release.
* In dist/zones.json n is name, p is latitude and longitude, s is source code, a contains search aliases, d is the rule, page is a guide PDF page, g contains polygon flag and path. G/Y/B/R/U mean off-leash, timed, on-leash, prohibited and unknown. Run python3 scripts/pack.py after editing JSON. The tests check bundle consistency and Sydney time transitions, not field conditions.

## Attribution

Land adapted from [ABS ASGS LGA 2025](https://geo.abs.gov.au/arcgis/rest/services/ASGS2025/LGA/FeatureServer/0). Shoreline and named water polygons adapted from [NSW DCS Spatial Services Water Theme](https://portal.spatial.nsw.gov.au/server/rest/services/NSW_Water_Theme/FeatureServer) layers 4 and 6. Selected place names and positions from [GeoNames](https://www.geonames.org/). Regional subsets converted to local coordinates in latitude/longitude order under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Leaflet 1.9.4 licence in dist. Council materials remain subject to their own terms.
