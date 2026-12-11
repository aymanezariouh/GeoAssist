import React, { useEffect, useState } from "react";
import { EmptyState, PageHeader } from "../components.jsx";
import { formatDate, shortId } from "../utils.js";
import { GeoJSON, MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";
import markerImage from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const emptyForm = { name: "", address: "", sector: "", longitude: "", latitude: "" };
const markerIcon = L.icon({ iconUrl: markerImage, shadowUrl: markerShadow, iconSize: [25, 41], iconAnchor: [12, 41] });

function SelectPoint({ onSelect }) {
  useMapEvents({ click(event) { onSelect(event.latlng); } });
  return null;
}

export default function SitesPage({ sites, sectors, perform, navigate }) {
  const [selectedId, setSelectedId] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", address: "" });

  useEffect(() => {
    setSelectedId((current) => sites.some((site) => site._id === current) ? current : sites[0]?._id || "");
  }, [sites]);

  const selectedSite = sites.find((site) => site._id === selectedId);

  function startEditing() {
    setEditForm({ name: selectedSite.name, address: selectedSite.address });
    setEditing(true);
  }

  async function saveEdit(event) {
    event.preventDefault();
    const result = await perform(`/sites/${selectedSite._id}`, { method: "PATCH", body: { name: editForm.name.trim(), address: editForm.address.trim() } }, "Site updated.");
    if (result) setEditing(false);
  }

  async function deleteSelected() {
    if (!selectedSite || !window.confirm(`Delete ${selectedSite.name}? Sites with breakdowns cannot be deleted.`)) return;
    const result = await perform(`/sites/${selectedSite._id}`, { method: "DELETE" }, "Site deleted.");
    if (result) { setSelectedId(""); setEditing(false); }
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function selectSector(id) {
    const sector = sectors.find((item) => item._id === id);
    const [longitude, latitude] = sector?.anchor?.coordinates || [];
    setForm((current) => ({
      ...current,
      sector: id,
      longitude: longitude === undefined ? "" : String(longitude),
      latitude: latitude === undefined ? "" : String(latitude),
    }));
  }

  async function submitSite(event) {
    event.preventDefault();
    const result = await perform("/sites", {
      method: "POST",
      body: {
        name: form.name.trim(),
        address: form.address.trim(),
        sector: form.sector,
        location: {
          type: "Point",
          coordinates: [Number(form.longitude), Number(form.latitude)],
        },
      },
    }, "Site added successfully.");
    if (result) {
      setForm(emptyForm);
      setSelectedId(result.site._id);
    }
  }

  return <>
    <PageHeader title="Sites" description="The locations where you report and track issues." />
    <div className="page-grid">
      <section className="content-panel"><div className="panel-heading"><div><h2>Your sites</h2><p>{sites.length} location{sites.length === 1 ? "" : "s"}</p></div></div>
        {sites.length ? <div className="select-list">{sites.map((site) => <button className={selectedId === site._id ? "select-row selected" : "select-row"} type="button" key={site._id} onClick={() => setSelectedId(site._id)}><strong>{site.name}</strong><span>{site.address}</span></button>)}</div> : <EmptyState title="No sites yet" description="Use the form to add the first location you manage." />}
      </section>
      <div className="detail-stack">
        <section className="content-panel"><div className="panel-heading"><div><h2>Site details</h2><p>{selectedSite ? shortId(selectedSite._id) : "Select a site"}</p></div></div>
          {selectedSite ? <><dl className="detail-list"><div><dt>Address</dt><dd>{selectedSite.address}</dd></div><div><dt>Sector</dt><dd>{selectedSite.sector?.name_fr || selectedSite.sector?.code || "—"}</dd></div><div><dt>Coordinates</dt><dd>{selectedSite.location?.coordinates?.join(", ") || "—"}</dd></div><div><dt>Added</dt><dd>{formatDate(selectedSite.createdAt)}</dd></div></dl>{editing ? <form className="workspace-form" onSubmit={saveEdit}><label htmlFor="edit-site-name">Site name</label><input id="edit-site-name" required value={editForm.name} onChange={(event) => setEditForm((current) => ({ ...current, name: event.target.value }))} /><label htmlFor="edit-site-address">Address</label><input id="edit-site-address" required value={editForm.address} onChange={(event) => setEditForm((current) => ({ ...current, address: event.target.value }))} /><div className="inline-actions"><button className="action-button" type="submit">Save changes</button><button className="outline-button" type="button" onClick={() => setEditing(false)}>Cancel</button></div></form> : <div className="inline-actions"><button className="outline-button" type="button" onClick={startEditing}>Edit site</button><button className="quiet-button" type="button" onClick={deleteSelected}>Delete site</button><button className="outline-button" type="button" onClick={() => navigate("breakdowns")}>View breakdowns</button></div>}</> : <EmptyState title="Select a location" description="Site details will appear here." />}
        </section>
        <section className="content-panel"><div className="panel-heading"><div><h2>Add a site</h2><p>Choose a sector and a point inside it.</p></div></div>
          {sectors.length ? <form className="workspace-form" onSubmit={submitSite}>
            <label htmlFor="site-name">Site name</label><input id="site-name" value={form.name} onChange={(event) => updateField("name", event.target.value)} required />
            <label htmlFor="site-address">Address</label><input id="site-address" value={form.address} onChange={(event) => updateField("address", event.target.value)} required />
            <label htmlFor="site-sector">Sector</label><select id="site-sector" value={form.sector} onChange={(event) => selectSector(event.target.value)} required><option value="">Choose a sector</option>{sectors.map((sector) => <option key={sector._id} value={sector._id}>{sector.name_fr || sector.code}</option>)}</select>
            <div className="form-two"><div><label htmlFor="site-longitude">Longitude</label><input id="site-longitude" type="number" min="-180" max="180" step="any" value={form.longitude} onChange={(event) => updateField("longitude", event.target.value)} required /></div><div><label htmlFor="site-latitude">Latitude</label><input id="site-latitude" type="number" min="-90" max="90" step="any" value={form.latitude} onChange={(event) => updateField("latitude", event.target.value)} required /></div></div>
            <p className="form-help">Selecting a sector fills its anchor point. Adjust the coordinates if your site is elsewhere in that sector.</p>
            <div><p className="form-help">Click the map to choose the site point.</p><MapContainer center={[35.17, -2.93]} zoom={12} className="site-picker-map" scrollWheelZoom={false}><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /><SelectPoint onSelect={({ lat, lng }) => setForm((current) => ({ ...current, longitude: String(lng), latitude: String(lat) }))} />{sectors.filter((sector) => sector.geometry?.coordinates?.length).map((sector) => <GeoJSON key={sector._id} data={sector.geometry} style={{ color: sector._id === form.sector ? "#176947" : "#8ab49a", weight: 2, fillOpacity: sector._id === form.sector ? 0.18 : 0.04 }} />)}{form.longitude !== "" && form.latitude !== "" && <Marker position={[Number(form.latitude), Number(form.longitude)]} icon={markerIcon} />}</MapContainer></div>
            <button className="action-button" type="submit">Add site</button>
          </form> : <EmptyState title="No sectors available" description="Seed the sectors in the backend before adding a site." />}
        </section>
      </div>
    </div>
  </>;
}
