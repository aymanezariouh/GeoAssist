import React from "react";
import { statusLabel } from "./utils.js";

export function PageHeader({ title, description, action }) {
  return <div className="page-header"><div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

export function StatusBadge({ status }) {
  return <span className={`status-badge status-${status || "unknown"}`}>{statusLabel(status)}</span>;
}

export function EmptyState({ title, description, action }) {
  return <div className="empty-state"><strong>{title}</strong><p>{description}</p>{action}</div>;
}
