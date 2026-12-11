export const activeMissionStatuses = ["pending", "accepted", "in_progress"];
export const openBreakdownStatuses = ["pending", "assigned", "in_progress"];

export function statusLabel(status) {
  return {
    pending: "Pending",
    assigned: "Assigned",
    accepted: "Accepted",
    in_progress: "In progress",
    resolved: "Resolved",
    completed: "Completed",
    rejected: "Rejected",
    cancelled: "Cancelled",
  }[status] || status || "Unknown";
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

export function shortId(id) {
  return id ? `#${String(id).slice(-6).toUpperCase()}` : "—";
}
