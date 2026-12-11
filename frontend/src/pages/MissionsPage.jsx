import React, { useEffect, useState } from "react";
import { EmptyState, PageHeader, StatusBadge } from "../components.jsx";
import { formatDate, shortId } from "../utils.js";

const technicianActions = {
  pending: [["Accept mission", "accept"], ["Reject mission", "reject"]],
  accepted: [["Start work", "start"]],
  in_progress: [["Complete mission", "complete"]],
};

export default function MissionsPage({ missions, role, perform, navigate }) {
  const [selectedId, setSelectedId] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => {
    setSelectedId((current) => missions.some((mission) => mission._id === current) ? current : missions[0]?._id || "");
  }, [missions]);
  const selected = missions.find((mission) => mission._id === selectedId);

  async function addNote(event) {
    event.preventDefault();
    if (!selected?.breakdown) return;
    const result = await perform(`/breakdowns/${selected.breakdown._id}/notes`, { method: "POST", body: { text: note.trim() } }, "Note added.");
    if (result) setNote("");
  }

  async function transition(action) {
    if (!selected || busy) return;
    if (action === "reject" && !window.confirm("Reject this mission? The client may assign another technician.")) return;
    setBusy(true);
    try {
      await perform(`/missions/${selected._id}/${action}`, { method: "PATCH" }, `Mission ${action === "complete" ? "completed" : `${action}ed`}.`);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <PageHeader title={role === "technician" ? "My missions" : "Missions"} description={role === "technician" ? "Review assignments and move each intervention through its next step." : "Follow the technicians assigned to your reported issues."} />
    <div className="page-grid">
      <section className="content-panel"><div className="panel-heading"><div><h2>{role === "technician" ? "Assignments" : "Assigned work"}</h2><p>{missions.length} mission{missions.length === 1 ? "" : "s"}</p></div></div>
        {missions.length ? <div className="select-list">{missions.map((mission) => <button className={selectedId === mission._id ? "select-row selected" : "select-row"} type="button" key={mission._id} onClick={() => setSelectedId(mission._id)}><span className="select-row-top"><strong>{mission.breakdown?.title || "Breakdown unavailable"}</strong><StatusBadge status={mission.status} /></span><span>{shortId(mission._id)} · {formatDate(mission.createdAt)}</span></button>)}</div> : <EmptyState title="No missions yet" description={role === "technician" ? "Client assignments will appear here." : "Assign a nearby technician from a pending breakdown."} action={role === "client" && <button className="text-button" type="button" onClick={() => navigate("breakdowns")}>View breakdowns</button>} />}
      </section>
      <section className="content-panel"><div className="panel-heading"><div><h2>Mission details</h2><p>{selected ? shortId(selected._id) : "Select a mission"}</p></div>{selected && <StatusBadge status={selected.status} />}</div>
        {selected ? <><h3 className="detail-title">{selected.breakdown?.title || "Breakdown unavailable"}</h3><p className="detail-description">{selected.breakdown?.description || "No description available."}</p><dl className="detail-list"><div><dt>Priority</dt><dd className="capitalize">{selected.breakdown?.priority || "—"}</dd></div><div><dt>{role === "technician" ? "Client" : "Technician"}</dt><dd>{role === "technician" ? selected.client?.name || "Unavailable" : selected.technician?.name || "Unavailable"}</dd></div><div><dt>Assigned</dt><dd>{formatDate(selected.createdAt)}</dd></div><div><dt>Breakdown status</dt><dd><StatusBadge status={selected.breakdown?.status} /></dd></div></dl>
          {role === "technician" && technicianActions[selected.status] && <div className="inline-actions">{technicianActions[selected.status].map(([label, action], index) => <button key={action} className={index === 0 ? "action-button" : "outline-button"} type="button" disabled={busy} onClick={() => transition(action)}>{busy ? "Updating…" : label}</button>)}</div>}
          {role === "client" && <button className="outline-button" type="button" onClick={() => navigate("breakdowns")}>View breakdowns</button>}
          <h3 className="section-title">History</h3><div className="stack-list">{(selected.breakdown?.history || []).map((event) => <div className="list-row" key={event._id}><div><strong>{event.status.replace("_", " ")}</strong><small>{formatDate(event.createdAt)}</small></div></div>)}</div>
          <h3 className="section-title">Notes</h3><div className="stack-list">{(selected.breakdown?.notes || []).map((item) => <div className="list-row" key={item._id}><div><strong>{item.text}</strong><small>{formatDate(item.createdAt)}</small></div></div>)}</div>
          {role === "technician" && !["completed", "cancelled", "rejected"].includes(selected.status) && <form className="workspace-form" onSubmit={addNote}><label htmlFor="mission-note">Add a note</label><textarea id="mission-note" required maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} /><button className="outline-button" type="submit">Post note</button></form>}
        </> : <EmptyState title="Select a mission" description="Details and available actions will appear here." />}
      </section>
    </div>
  </>;
}
