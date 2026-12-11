import React, { useEffect, useState } from "react";
import { GeoJSON, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import markerImage from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { apiRequest } from "../api.js";
import { EmptyState, PageHeader } from "../components.jsx";

const markerIcon = L.icon({ iconUrl: markerImage, shadowUrl: markerShadow, iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34] });
const nador = [35.17, -2.93];
const point = (coordinates) => Array.isArray(coordinates) && coordinates.length === 2 ? [coordinates[1], coordinates[0]] : null;

function FocusPoint({ position }) {
  const map = useMap();
  useEffect(() => { if (position) map.setView(position, map.getZoom()); }, [map, position?.[0], position?.[1]]);
  return null;
}

export default function MapPage({ sites, sectors, breakdowns, token, role, navigate, perform }) {
  const [tileError, setTileError] = useState(false);
  const [tilesLoaded, setTilesLoaded] = useState(false);
  const [nearby, setNearby] = useState([]);
  const [selectedBreakdown, setSelectedBreakdown] = useState("");
  const [radiusKm, setRadiusKm] = useState(5);
  const [technician, setTechnician] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (role !== "technician") return;
    apiRequest("/auth/me", { token }).then(({ user }) => setTechnician(user)).catch((loadError) => setError(loadError.message));
  }, [role, token]);

  useEffect(() => {
    if (tilesLoaded) return;
    const timeout = window.setTimeout(() => setTileError(true), 8000);
    return () => window.clearTimeout(timeout);
  }, [tilesLoaded]);

  async function findMarkers() {
    setError("");
    setLoading(true);
    try {
      const path = role === "client"
        ? `/breakdowns/${selectedBreakdown}/technicians`
        : `/technicians/nearby-breakdowns?radiusKm=${radiusKm}`;
      const data = await apiRequest(path, { token });
      setNearby(role === "client" ? data.technicians || [] : data.breakdowns || []);
    } catch (loadError) {
      setError(loadError.message);
      setNearby([]);
    } finally {
      setLoading(false);
    }
  }

  async function claim(item) {
    const result = await perform("/missions/claim", { method: "POST", body: { breakdownId: item._id, radiusKm } }, "Mission claimed.");
    if (result) { setNearby([]); navigate("missions"); }
  }

  const mappedSites = sites.filter((site) => point(site.location?.coordinates));
  const sectorFeatures = sectors.filter((sector) => sector.geometry?.coordinates?.length).map((sector) => ({ type: "Feature", geometry: sector.geometry, properties: { name: sector.name_fr, code: sector.code } }));
  const pendingBreakdowns = breakdowns.filter((item) => item.status === "pending");
  const ownPoint = point(technician?.techDetails?.lastGeoJSON?.coordinates);

  return <>
    <PageHeader title="Site map" description="Nador sectors, sites and nearby field work." />
    <div className="map-page-grid">
      <section className="content-panel">
        <div className="map-controls">
          {role === "client" ? <><label htmlFor="map-breakdown">Pending breakdown</label><select id="map-breakdown" value={selectedBreakdown} onChange={(event) => { setSelectedBreakdown(event.target.value); setNearby([]); }}><option value="">Choose a breakdown</option>{pendingBreakdowns.map((item) => <option key={item._id} value={item._id}>{item.title}</option>)}</select></> : <><label htmlFor="map-radius">Search radius</label><select id="map-radius" value={radiusKm} onChange={(event) => setRadiusKm(Number(event.target.value))}>{[1, 5, 10, 20, 50].map((value) => <option key={value} value={value}>{value} km</option>)}</select></>}
          <button className="outline-button" type="button" disabled={loading || (role === "client" && !selectedBreakdown)} onClick={findMarkers}>{loading ? "Searching…" : role === "client" ? "Show nearby technicians" : "Find nearby breakdowns"}</button>
        </div>
        {error && <p role="alert" className="inline-error">{error}</p>}
        {tileError && <p role="status" className="form-help">Map tiles could not load. The location list remains available below.</p>}
        <MapContainer center={ownPoint || (mappedSites[0] && point(mappedSites[0].location.coordinates)) || nador} zoom={12} className="leaflet-map" scrollWheelZoom={false}>
          <FocusPoint position={ownPoint} />
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" eventHandlers={{ tileload: () => { setTilesLoaded(true); setTileError(false); }, tileerror: () => setTileError(true) }} />
          {sectorFeatures.length > 0 && <GeoJSON key={sectorFeatures.map((item) => item.properties.code).join("-")} data={{ type: "FeatureCollection", features: sectorFeatures }} style={{ color: "#34875d", weight: 2, fillOpacity: 0.08 }} onEachFeature={(feature, layer) => layer.bindPopup(feature.properties.name || feature.properties.code)} />}
          {mappedSites.map((site) => <Marker key={site._id} position={point(site.location.coordinates)} icon={markerIcon}><Popup><strong>{site.name}</strong><br />{site.address}</Popup></Marker>)}
          {ownPoint && <Marker position={ownPoint} icon={markerIcon}><Popup>Your current location</Popup></Marker>}
          {nearby.map((item) => {
            const coordinates = role === "client" ? item.techDetails?.lastGeoJSON?.coordinates : item.location?.coordinates;
            return point(coordinates) ? <Marker key={item._id} position={point(coordinates)} icon={markerIcon}><Popup><strong>{item.name || item.title}</strong><br />{role === "client" ? `${(item.distance / 1000).toFixed(1)} km away` : `${item.distanceKm} km away`}</Popup></Marker> : null;
          })}
        </MapContainer>
      </section>
      <section className="content-panel"><div className="panel-heading"><div><h2>{role === "client" ? "Located sites" : "Nearby breakdowns"}</h2><p>{role === "client" ? mappedSites.length : nearby.length} shown</p></div></div>
        {role === "client" ? (mappedSites.length ? <div className="stack-list">{mappedSites.map((site) => <div className="list-row" key={site._id}><div><strong>{site.name}</strong><small>{site.address}</small></div></div>)}</div> : <EmptyState title="No located sites" description="Add a site to place it on the map." action={<button className="text-button" type="button" onClick={() => navigate("sites")}>Add a site</button>} />) : (nearby.length ? <div className="stack-list">{nearby.map((item) => <div className="list-row" key={item._id}><div><strong>{item.title}</strong><small>{item.distanceKm} km · {item.priority} priority</small></div><button type="button" className="outline-button" onClick={() => claim(item)}>Take mission</button></div>)}</div> : <EmptyState title="No nearby results" description="Set your location and availability, then search the area." />)}
      </section>
    </div>
  </>;
}
