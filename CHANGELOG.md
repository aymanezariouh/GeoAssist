# Changelog

## 2026-12-11 — Completion pass

- **Backend authentication:** normalized email lookup and added `/auth/me` so restored browser sessions are verified (`authController.js`, `authRoutes.js`). Stopped logging MongoDB connection strings (`config/db.js`).
- **Backend reporting:** copied sector/location into new breakdowns, added notes/history/resolution time and a 2dsphere index, guarded inactive sectors, added combined list filters and a safe backfill for older records (`breakdown.schema.js`, `breakdownController.js`, `backfillBreakdownLocations.js`).
- **Backend technician/mission flow:** added radius-based `$geoNear` search and transactional claim, distance recheck, lifecycle history, and role/owner checks (`technicianController.js`, `missionController.js`, routes).
- **Statistics:** added a client-only sector/time aggregation and API route, with old-record lookups and null means for sectors without completed work (`statisticsController.js`, `statisticsRoutes.js`).
- **Frontend:** added `AuthContext` with localStorage restoration, role guards and URL routing; completed site edit/delete, breakdown filters/notes/history, technician browser geolocation, Leaflet maps and marker lists, and a sector statistics page (`frontend/src/`). Existing login and workspace design were retained.
- **Frontend selection fix:** kept the active workspace page mounted during data refresh so form state and the selected site do not reset after mutations (`Workspace.jsx`).
- **Testing and delivery:** added isolated real-HTTP and Chrome browser tests, additive demo seed, implementation class diagram, README and detailed `API.md`, test report, final report, and 16-chapter learning guide.

Earlier commits in this repository already implemented base routes/models and several transaction/identity fixes. This entry describes the completion pass and does not claim those earlier fixes as new work.
