import React, { useEffect, useState } from "react";
import { PageHeader } from "../components.jsx";
import { apiRequest } from "../api.js";

export default function TechnicianToolsPage({ perform, token }) {
  const [longitude, setLongitude] = useState("");
  const [latitude, setLatitude] = useState("");
  const [availability, setAvailability] = useState(null);
  const [locationError, setLocationError] = useState("");
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    apiRequest("/auth/me", { token }).then(({ user }) => {
      setAvailability(Boolean(user.techDetails?.availability));
      const coordinates = user.techDetails?.lastGeoJSON?.coordinates;
      if (coordinates) { setLongitude(String(coordinates[0])); setLatitude(String(coordinates[1])); }
    }).catch((error) => setLocationError(error.message));
  }, [token]);

  function useBrowserLocation() {
    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError("Browser location is unavailable. Enter coordinates manually.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setLongitude(String(coords.longitude)); setLatitude(String(coords.latitude)); setLocating(false); },
      () => { setLocationError("Location permission was denied or the position is unavailable. Enter coordinates manually."); setLocating(false); },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function updateAvailability(value) {
    const result = await perform("/technicians/availability", { method: "PATCH", body: { availability: value } }, value ? "You are marked available." : "You are marked unavailable.");
    if (result) setAvailability(value);
  }

  async function updateLocation(event) {
    event.preventDefault();
    await perform("/technicians/location", { method: "PATCH", body: { coordinates: [Number(longitude), Number(latitude)] } }, "Your location was updated.");
  }

  return <>
    <PageHeader title="Field settings" description="Set your availability and current location for nearby assignments." />
    <div className="overview-grid">
      <section className="content-panel"><div className="panel-heading"><div><h2>Availability</h2><p>Let clients know whether you can take new work.</p></div></div><p className="detail-description">{availability === null ? "Choose a status to update the backend." : availability ? "Currently marked available." : "Currently marked unavailable."}</p><div className="inline-actions"><button className="action-button" type="button" onClick={() => updateAvailability(true)}>Mark available</button><button className="outline-button" type="button" onClick={() => updateAvailability(false)}>Mark unavailable</button></div></section>
      <section className="content-panel"><div className="panel-heading"><div><h2>Your location</h2><p>Use your browser or enter coordinates.</p></div></div><button className="outline-button" type="button" onClick={useBrowserLocation} disabled={locating}>{locating ? "Finding your position…" : "Use browser location"}</button>{locationError && <p role="alert" className="inline-error">{locationError}</p>}<form className="workspace-form" onSubmit={updateLocation}><div className="form-two"><div><label htmlFor="tech-longitude">Longitude</label><input id="tech-longitude" type="number" min="-180" max="180" step="any" required value={longitude} onChange={(event) => setLongitude(event.target.value)} /></div><div><label htmlFor="tech-latitude">Latitude</label><input id="tech-latitude" type="number" min="-90" max="90" step="any" required value={latitude} onChange={(event) => setLatitude(event.target.value)} /></div></div><p className="form-help">Use longitude first, then latitude. Nearby matching uses this point.</p><button className="action-button" type="submit">Update location</button></form></section>
    </div>
  </>;
}
