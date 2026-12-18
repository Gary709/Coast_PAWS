# Coast Paws

Interactive NSW dog-access map. The demo starts at Tomakin. The interface uses Australian English, with local place names and links to council rules.

## Run locally

From the repository root, run `python3 -m http.server 8080 --directory dist` and open http://localhost:8080. No build or API key is needed. Publish the contents of `dist/` as a static site. Online map layers require internet access.

## Project layout

- `dist/index.html` contains the responsive layout and styles.
- `dist/app.js` handles the Leaflet map, filters, location search and zone details.
- `dist/data.js` contains 197 mapped features in the 18 December 2026 demo snapshot.
- `dist/l.js`, `dist/l.css` and `dist/Leaflet-LICENSE.txt` are Leaflet 1.9.4.
- JPEG files provide fallback satellite imagery. Imagery credits include Esri, Maxar and Earthstar Geographics. Third-party imagery and council data remain subject to their respective terms.

## Coverage and data updates

The map spans NSW. Unmarked areas have unknown rules. Check local signs, seasonal restrictions and closures.

- [Eurobodalla](https://www.esc.nsw.gov.au/residents/pets/dog-friendly-beaches-and-areas) — 100 line and polygon features from the council's embedded Google My Maps layer.
- [Byron Shire](https://www.byron.nsw.gov.au/Residential-Services/Pets/Dog-Owner-Responsibilities-Leashing/Dog-Exercise-Areas) — 90 features from the council's ArcGIS dogAreas layer.
- [Shoalhaven](https://doc.shoalhaven.nsw.gov.au/LinkGeneratorAPI/record/8901006/preview_latest_final_version_pdf) — 7 manually traced segments. These boundaries are approximate.

To rebuild the snapshot after reviewing the council sources, run the following from the repository root.

```sh
mkdir -p inputs
curl -fLsS 'https://www.google.com/maps/d/kml?mid=1lOmOYcDPhekX_YHtqbkn6WdGjPWHyEzi&forcekml=1' -o inputs/e.kml
curl -fLsS 'https://services7.arcgis.com/SqbRuGmmUbhRpdi1/arcgis/rest/services/dogAreas/FeatureServer/8/query?where=1%3D1&outFields=*&outSR=4326&f=geojson' -o inputs/dog.json
python3 scripts/build_data.py
node --check dist/app.js
node --check dist/data.js
```

Confirm the KML folder order (on-leash, prohibited, timeshare, off-leash) and ArcGIS classes before rebuilding. Recheck manually traced segments, dates and rules in app.js separately. Test search, filters and map controls on mobile and desktop before release.
