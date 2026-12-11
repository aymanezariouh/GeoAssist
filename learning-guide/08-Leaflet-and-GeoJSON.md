# 08 — Leaflet and GeoJSON

1. **What:** `MapPage.jsx` renders Nador sector polygons, site markers, nearby technician or breakdown markers, and popups with React Leaflet. `SitesPage.jsx` lets a client click a map to choose a new site point.
2. **Why:** Users need geographic context for reports and technician proximity. Lists remain usable when external tiles fail.
3. **How:** `MapContainer` hosts a Leaflet map, `TileLayer` supplies imagery, `GeoJSON` draws polygons, and `Marker`/`Popup` show points/details. A `tileerror` displays a message.
4. **Prerequisites:** Latitude/longitude, GeoJSON Point/Polygon, React components, map layers, and geospatial indexes.
5. **Files:** `frontend/src/pages/MapPage.jsx`, `SitesPage.jsx`, `workspace.css`; `backend/src/models/sector.schema.js`, `Site.schema.js`, `breakdown.schema.js`.
6. **Steps:** Load Leaflet CSS → give map a real height → render sector GeoJSON → convert point order for markers → add popups → keep a text list fallback → test tile failure and mobile size.
7. **Snippet:** `const point = (coordinates) => [coordinates[1], coordinates[0]];`. MongoDB and GeoJSON use `[longitude, latitude]`; Leaflet marker positions use `[latitude, longitude]`. Do this conversion at the UI boundary only.
8. **Data flow:** `seedSectors.js` reads `backend/data/Nador_GeoAssist_enriched.geojson`; sector API returns geometry; `Workspace` passes sectors to `MapPage`; React Leaflet renders each polygon without changing stored coordinates.
9. **Alternative:** Plain Leaflet imperative code would need manual mount/unmount cleanup. React Leaflet matches the existing component model; the browser still uses Leaflet underneath.
10. **Mistakes:** Missing Leaflet CSS, zero-height container, malformed Polygon rings, reversing coordinates in the database, or assuming a map tile failure removes GeoJSON/markers.
11. **Debug:** Inspect the returned `geometry.type` and coordinates; check `.leaflet-container` height; zoom to Nador; compare one known point in the text list and marker; inspect tile requests separately.
12. **Practice:** Keep attribution for tile sources, support keyboard/text alternatives, and avoid treating third-party tiles as guaranteed availability.
13. **Docs/search:** [React Leaflet setup](https://react-leaflet.js.org/docs/start-setup/), [Leaflet GeoJSON](https://leafletjs.com/reference.html#geojson), [MongoDB GeoJSON](https://www.mongodb.com/docs/manual/reference/geojson/). Search `Leaflet lat lng GeoJSON lon lat`.
14. **Exercise:** Add two sites with different coordinates and verify there are two markers; click each marker and compare the popup with the located-sites list.
15. **Teacher question:** Why can the Polygon geometry pass directly to `GeoJSON` while a marker's coordinates are reversed for Leaflet?
