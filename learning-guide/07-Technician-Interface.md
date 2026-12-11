# 07 — Technician interface

1. **What:** Technicians set availability/location, search open breakdowns within 0.1–50 km, claim a nearby mission, and accept/reject/start/complete assigned work.
2. **Why:** The API must prevent unavailable or busy technicians from taking work and enforce the mission lifecycle.
3. **How:** `TechnicianToolsPage` calls PATCH location/availability. `MapPage` calls `GET /technicians/nearby-breakdowns`, then `POST /missions/claim`. `MissionsPage` offers only actions valid for the current status.
4. **Prerequisites:** Geolocation, GeoJSON, transactions, state transitions, role middleware, and props/callbacks.
5. **Files:** `pages/TechnicianToolsPage.jsx`, `MapPage.jsx`, `MissionsPage.jsx`; `technicianController.js`, `missionController.js`, `technicianRoutes.js`, `missionRoutes.js`.
6. **Steps:** Record `[longitude, latitude]` → mark available → search radius → inspect nearest results → claim → accept → start → complete. Also test reject/reassignment.
7. **Snippet:** `const result = await perform(`/missions/${selected._id}/${action}`, { method: "PATCH" }, message);`. The UI action must match an actual backend route and HTTP method.
8. **Data flow:** The server reads technician ID from JWT, checks availability and no active mission, uses `$geoNear`, and returns up to five distances. Claim rechecks status, distance, and availability in a transaction before creating a mission.
9. **Alternative:** A client can also assign a nearby technician through the existing workflow. Technician claim was added because GEO-8/GEO-13 explicitly describe technician-led proximity and takeover.
10. **Mistakes:** Closing before starting, claiming from a stale search result, trusting a radius sent by the browser without rechecking, or showing availability as true during an active mission.
11. **Debug:** Test one PATCH at a time, inspect mission and breakdown statuses together, and use 409 responses to identify stale state or invalid transitions.
12. **Practice:** Keep the UI's offered actions aligned with server rules, but treat server 409 as authoritative if two users race.
13. **Docs/search:** [MongoDB transactions](https://www.mongodb.com/docs/manual/core/transactions/), [GeoJSON](https://www.mongodb.com/docs/manual/reference/geojson/). Search `finite state machine mission status`.
14. **Exercise:** Create a table of allowed transitions and write one API test that completion from `pending` returns 409.
15. **Teacher question:** Why does the server check eligibility again during claim even after the search returned the breakdown?
