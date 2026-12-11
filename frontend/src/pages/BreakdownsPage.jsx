import React, { useEffect, useState } from "react";
import { apiRequest } from "../api.js";
import { EmptyState, PageHeader, StatusBadge } from "../components.jsx";
import { formatDate, shortId } from "../utils.js";

const emptyForm = { title: "", description: "", site: "", priority: "medium" };

export default function BreakdownsPage({ breakdowns, sites, token, perform, navigate }) {
  const [selectedId, setSelectedId] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [nearby, setNearby] = useState(null);
  const [nearbyError, setNearbyError] = useState("");
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    setSelectedId((current) => breakdowns.some((item) => item._id === current) ? current : breakdowns[0]?._id || "");
  }, [breakdowns]);
  useEffect(() => { setNearby(null); setNearbyError(""); }, [selectedId]);

  const selected = breakdowns.find((item) => item._id === selectedId);
  const visibleBreakdowns = breakdowns.filter((item) =>
    (!statusFilter || item.status === statusFilter) &&
    `${item.title} ${item.site?.name || ""}`.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const visibleSelected = visibleBreakdowns.find((item) => item._id === selectedId);

  async function addNote(event) {
    event.preventDefault();
    if (!visibleSelected) return;
    const result = await perform(`/breakdowns/${visibleSelected._id}/notes`, { method: "POST", body: { text: note.trim() } }, "Note added.");
    if (result) setNote("");
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submitBreakdown(event) {
    event.preventDefault();
    const result = await perform("/breakdowns", {
      method: "POST",
      body: { ...form, title: form.title.trim(), description: form.description.trim() },
    }, "Breakdown reported successfully.");
    if (result) {
      setForm(emptyForm);
      setSelectedId(result.breakdown._id);
    }
  }

  async function cancelBreakdown() {
    if (!selected || !window.confirm("Cancel this breakdown?")) return;
    await perform(`/breakdowns/${selected._id}/cancel`, { method: "PATCH" }, "Breakdown cancelled.");
  }

  async function findNearby() {
    if (!selected) return;
    setNearbyLoading(true);
    setNearbyError("");
    try {
      const result = await apiRequest(`/breakdowns/${selected._id}/technicians`, { token });
      setNearby(result.technicians || []);
    } catch (error) {
      setNearbyError(error.message);
    } finally {
      setNearbyLoading(false);
    }
  }

  async function assignTechnician(technicianId) {
    const result = await perform("/missions", {
      method: "POST",
      body: { breakdownId: selected._id, technicianId },
    }, "Mission assigned to the technician.");
    if (result) setNearby(null);
  }

  return <>
    <PageHeader title="Breakdowns" description="Report an issue, find nearby technicians and follow its status." />
    <div className="page-grid">
      <section className="content-panel"><div className="panel-heading"><div><h2>Reported issues</h2><p>{visibleBreakdowns.length} of {breakdowns.length} breakdowns</p></div></div>
        <div className="list-filters"><label htmlFor="breakdown-search">Search</label><input id="breakdown-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Title or site" /><label htmlFor="breakdown-status">Status</label><select id="breakdown-status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">All statuses</option>{["pending", "assigned", "in_progress", "resolved", "cancelled"].map((status) => <option key={status} value={status}>{status.replace("_", " ")}</option>)}</select></div>
        {visibleBreakdowns.length ? <div className="select-list">{visibleBreakdowns.map((item) => <button className={selectedId === item._id ? "select-row selected" : "select-row"} type="button" key={item._id} onClick={() => setSelectedId(item._id)}><span className="select-row-top"><strong>{item.title}</strong><StatusBadge status={item.status} /></span><span>{item.site?.name || "Site unavailable"} · {formatDate(item.createdAt)}</span></button>)}</div> : <EmptyState title="No matching breakdowns" description="Clear the search or status filter to see more results." />}
      </section>
      <div className="detail-stack">
        <section className="content-panel"><div className="panel-heading"><div><h2>Breakdown details</h2><p>{selected ? shortId(selected._id) : "Select a breakdown"}</p></div>{selected && <StatusBadge status={selected.status} />}</div>
          {visibleSelected ? <><p className="detail-description">{selected.description}</p><dl className="detail-list"><div><dt>Site</dt><dd>{selected.site?.name || "Site unavailable"}</dd></div><div><dt>Priority</dt><dd className="capitalize">{selected.priority}</dd></div><div><dt>Reported</dt><dd>{formatDate(selected.createdAt)}</dd></div></dl>
            {selected.status === "pending" && <div className="inline-actions"><button className="action-button" type="button" onClick={findNearby} disabled={nearbyLoading || !selected.site}>{nearbyLoading ? "Finding technicians…" : "Find nearby technicians"}</button><button className="quiet-button" type="button" onClick={cancelBreakdown}>Cancel breakdown</button></div>}
            {nearbyError && <p className="inline-error" role="alert">{nearbyError}</p>}
            {selected.status === "pending" && nearby && <div className="nearby-results"><h3>Available within 5 km</h3>{nearby.length ? nearby.map((technician) => <div className="technician-row" key={technician._id}><div><strong>{technician.name}</strong><small>{(technician.distance / 1000).toFixed(1)} km away</small></div><button className="outline-button" type="button" onClick={() => assignTechnician(technician._id)}>Assign</button></div>) : <p>No available technicians were found nearby.</p>}</div>}
            {selected.status !== "pending" && <button className="outline-button" type="button" onClick={() => navigate("missions")}>View missions</button>}
            <h3 className="section-title">History</h3><div className="stack-list">{(selected.history || []).map((event) => <div className="list-row" key={event._id}><div><strong>{event.status.replace("_", " ")}</strong><small>{formatDate(event.createdAt)} · {event.actor?.name || "User"}</small></div></div>)}</div>
            <h3 className="section-title">Notes</h3><div className="stack-list">{(selected.notes || []).map((item) => <div className="list-row" key={item._id}><div><strong>{item.text}</strong><small>{item.author?.name || "User"} · {formatDate(item.createdAt)}</small></div></div>)}</div>
            {!(["resolved", "cancelled"].includes(selected.status)) && <form className="workspace-form" onSubmit={addNote}><label htmlFor="breakdown-note">Add a note</label><textarea id="breakdown-note" value={note} maxLength={1000} required onChange={(event) => setNote(event.target.value)} /><button className="outline-button" type="submit">Post note</button></form>}
          </> : <EmptyState title="Select an issue" description="Its details and available actions will appear here. If it is filtered out, clear the filters." />}
        </section>
        <section className="content-panel"><div className="panel-heading"><div><h2>Report a breakdown</h2><p>Describe the issue at one of your sites.</p></div></div>
          {sites.length ? <form className="workspace-form" onSubmit={submitBreakdown}>
            <label htmlFor="breakdown-title">Title</label><input id="breakdown-title" value={form.title} onChange={(event) => updateField("title", event.target.value)} required />
            <label htmlFor="breakdown-description">Description</label><textarea id="breakdown-description" rows="3" value={form.description} onChange={(event) => updateField("description", event.target.value)} required />
            <label htmlFor="breakdown-site">Site</label><select id="breakdown-site" value={form.site} onChange={(event) => updateField("site", event.target.value)} required><option value="">Choose a site</option>{sites.map((site) => <option key={site._id} value={site._id}>{site.name}</option>)}</select>
            <label htmlFor="breakdown-priority">Priority</label><select id="breakdown-priority" value={form.priority} onChange={(event) => updateField("priority", event.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>
            <button className="action-button" type="submit">Report breakdown</button>
          </form> : <EmptyState title="Add a site first" description="A breakdown must be linked to a site." action={<button className="text-button" type="button" onClick={() => navigate("sites")}>Go to sites</button>} />}
        </section>
      </div>
    </div>
  </>;
}
