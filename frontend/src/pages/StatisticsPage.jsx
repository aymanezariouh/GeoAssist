import React, { useEffect, useState } from "react";
import { apiRequest } from "../api.js";
import { EmptyState, PageHeader } from "../components.jsx";

export default function StatisticsPage({ token }) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [filters, setFilters] = useState({ start: "", end: "" });
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (filters.start) params.set("start", filters.start);
    if (filters.end) params.set("end", filters.end);
    setLoading(true);
    setError("");
    apiRequest(`/statistics/sectors${params.size ? `?${params}` : ""}`, { token, signal: controller.signal })
      .then((data) => setRows(data.statistics || []))
      .catch((loadError) => { if (!controller.signal.aborted) setError(loadError.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token, filters]);

  function applyFilters(event) {
    event.preventDefault();
    if (start && end && start > end) {
      setError("Start date must be before end date.");
      return;
    }
    setFilters({ start, end });
  }

  return <>
    <PageHeader title="Statistics" description="Reported breakdowns by sector and reporting period." />
    <form className="content-panel statistics-filter" onSubmit={applyFilters}>
      <label>From <input type="date" value={start} onChange={(event) => setStart(event.target.value)} /></label>
      <label>To <input type="date" value={end} onChange={(event) => setEnd(event.target.value)} /></label>
      <button className="action-button" type="submit">Apply dates</button>
      <button className="outline-button" type="button" onClick={() => { setStart(""); setEnd(""); setFilters({ start: "", end: "" }); }}>Clear</button>
    </form>
    {loading && <p role="status" className="loading-note">Loading statistics…</p>}
    {error && <p role="alert" className="inline-error">{error}</p>}
    {!loading && !error && (rows.length ? <div className="statistics-grid">{rows.map((row) => <section className="metric-card" key={String(row.sectorId)}><span>{row.sectorName}</span><strong>{row.total} reported</strong><small>{row.completed} completed · Average resolution: {row.averageMinutes == null ? "—" : `${row.averageMinutes} min`}</small></section>)}</div> : <section className="content-panel"><EmptyState title="No breakdowns in this period" description="Try a wider date range or report a breakdown first." /></section>)}
  </>;
}
