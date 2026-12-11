# 15 — Rebuild GeoAssist yourself

Create an **empty practice project** outside this repository. Complete each checkpoint before reading its solution pointer below. Use new, non-production test data. Keep a short notebook of request/response examples and bugs.

## Exercises — attempt first

1. Create a root npm workspace with `frontend/` (Vite/React) and `backend/` (Express). Add health endpoint and a login page shell.
2. Add MongoDB and a one-node replica set. Create User, Sector, Site, Breakdown, and Mission schemas with references and indexes.
3. Add two roles, hashed passwords, JWT login, authentication middleware, and role middleware. Test 400/401/403.
4. Import three Nador GeoJSON sectors; create site POST/GET/PATCH/DELETE with owner checks and coordinate validation.
5. Add breakdown POST/GET/cancel. Copy sector/location from the site and record initial history. Block deletion of sites with reports.
6. Add technician location and availability routes. Reject invalid points and busy availability changes.
7. Add `$geoNear` proximity searches for both the client and technician views. Return distances and limit results to five.
8. Add transactional mission assignment/claim and valid status transitions. Test rollback, rejection, and reassignment.
9. Add notes and history with server-assigned actor/time, owner or assigned-technician permissions, and closed-state restrictions.
10. Build `apiRequest`, controlled forms, `Workspace` data loading, and success/error/empty states. Pass `perform` and `navigate` as props.
11. Build `AuthProvider` with localStorage restoration and `/auth/me`; then add React Router role guards and 404/unauthorized pages.
12. Add Leaflet sector polygons, site markers, popups, site point selection, technician markers, and a text fallback.
13. Add browser geolocation with manual fallback. Verify `[lon, lat]` goes to MongoDB and `[lat, lon]` to Leaflet.
14. Write the sector statistics aggregation and a date-filtered dashboard. Verify 30/90/open gives 60 minutes.
15. Write isolated HTTP and Chrome browser tests, seed demo data, update README, and give a 45-minute walkthrough without reading notes.

## Solution pointers — open only after your attempt

<details><summary>Show file and idea pointers</summary>

1. `package.json`, `frontend/vite.config.js`, `backend/src/app.js`.
2. `backend/src/models/`; use `2dsphere` for geospatial point fields.
3. `authController.js`, `authMiddleware.js`; sign `{ userId, role }` and read `req.user.userId`.
4. `seedSectors.js`, `siteController.js`; compare the point with sector geometry using `$geoIntersects`.
5. `breakdownController.js`, `breakdown.schema.js`; write report and site version in one transaction.
6. `technicianController.js`; store point and `positionUpdatedAt` together.
7. `findNearbyTechnicians` and `getNearbyBreakdowns`; `$geoNear` first, meters on server, km for UI.
8. `missionController.js`; conditional `findOneAndUpdate` inside `withTransaction`.
9. `addBreakdownNote`, `history` array; derive actor from JWT.
10. `frontend/src/api.js`, `Workspace.jsx`, `SitesPage.jsx`, `BreakdownsPage.jsx`.
11. `AuthContext.jsx`, `Routes.jsx`; validate saved session and delay guards while checking.
12. `MapPage.jsx`, `SitesPage.jsx`; `MapContainer`, `GeoJSON`, `Marker`, `Popup`.
13. `TechnicianToolsPage.jsx`; browser API fills controlled inputs before PATCH.
14. `statisticsController.js`, `StatisticsPage.jsx`; average only resolved rows with completion dates.
15. `backend/tests/integration.test.js`, `frontend/tests/browser.test.js`, root README, `test-result/`.

</details>

## Self-check

For each step, explain what enters through props or HTTP, what state/database document changes, which error response is possible, and how you would test it without using real project data. If you cannot explain one line, delete that line from your practice copy and rebuild it from the route's purpose.
