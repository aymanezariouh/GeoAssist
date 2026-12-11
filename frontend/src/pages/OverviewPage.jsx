import React from "react";
import { EmptyState, PageHeader, StatusBadge } from "../components.jsx";
import { activeMissionStatuses, formatDate, openBreakdownStatuses, shortId } from "../utils.js";

export default function OverviewPage({ role, user, sites, breakdowns, missions, navigate }) {
  const activeMissions = missions.filter((mission) => activeMissionStatuses.includes(mission.status));

  if (role === "technician") {
    return <>
      <PageHeader title={`Good to see you, ${user.name.split(" ")[0]}.`} description="Your assigned work and the next action are in one place." action={<button className="action-button" type="button" onClick={() => navigate("missions")}>View my missions</button>} />
      <div className="metric-grid two"><div className="metric-card"><span>Active missions</span><strong>{activeMissions.length}</strong><small>Pending, accepted or in progress</small></div><div className="metric-card"><span>Completed missions</span><strong>{missions.filter((mission) => mission.status === "completed").length}</strong><small>Your resolved work</small></div></div>
      <section className="content-panel"><div className="panel-heading"><div><h2>Next up</h2><p>Your most recent active assignments</p></div></div>
        {activeMissions.length ? <div className="stack-list">{activeMissions.slice(0, 4).map((mission) => <div className="list-row" key={mission._id}><div><strong>{mission.breakdown?.title || "Breakdown unavailable"}</strong><small>{shortId(mission._id)} · {formatDate(mission.createdAt)}</small></div><StatusBadge status={mission.status} /></div>)}</div> : <EmptyState title="No active missions" description="New assignments will appear here when a client assigns you." />}
      </section>
    </>;
  }

  const openBreakdowns = breakdowns.filter((item) => openBreakdownStatuses.includes(item.status));
  return <>
    <PageHeader title={`Good to see you, ${user.name.split(" ")[0]}.`} description="Your sites, reported issues and interventions at a glance." action={<button className="action-button" type="button" onClick={() => navigate("breakdowns")}>Report a breakdown</button>} />
    <div className="metric-grid"><div className="metric-card"><span>Sites</span><strong>{sites.length}</strong><small>Locations in your workspace</small></div><div className="metric-card"><span>Open breakdowns</span><strong>{openBreakdowns.length}</strong><small>Waiting or being handled</small></div><div className="metric-card"><span>Active missions</span><strong>{activeMissions.length}</strong><small>Technician work underway</small></div></div>
    <div className="overview-grid">
      <section className="content-panel"><div className="panel-heading"><div><h2>Needs attention</h2><p>Open issues across your sites</p></div><button className="text-button" type="button" onClick={() => navigate("breakdowns")}>All breakdowns</button></div>
        {openBreakdowns.length ? <div className="stack-list">{openBreakdowns.slice(0, 5).map((item) => <div className="list-row" key={item._id}><div><strong>{item.title}</strong><small>{item.site?.name || "Site unavailable"} · {formatDate(item.createdAt)}</small></div><StatusBadge status={item.status} /></div>)}</div> : <EmptyState title="No open breakdowns" description="Reported issues will appear here." action={<button className="text-button" type="button" onClick={() => navigate("breakdowns")}>Report an issue</button>} />}
      </section>
      <section className="content-panel"><div className="panel-heading"><div><h2>Your sites</h2><p>Locations linked to your account</p></div><button className="text-button" type="button" onClick={() => navigate("sites")}>All sites</button></div>
        {sites.length ? <div className="stack-list">{sites.slice(0, 5).map((site) => <div className="list-row" key={site._id}><div><strong>{site.name}</strong><small>{site.address}</small></div></div>)}</div> : <EmptyState title="No sites yet" description="Add your first site to start reporting issues." action={<button className="text-button" type="button" onClick={() => navigate("sites")}>Add a site</button>} />}
      </section>
    </div>
  </>;
}
