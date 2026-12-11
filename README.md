# GeoAssist

GeoAssist lets clients manage Nador sites, report breakdowns, find nearby technicians, assign missions, and follow resolution. Technicians can publish their location and availability, find nearby open work, claim a mission, and progress it through acceptance, start, and completion. The frontend is React/Vite; the API is Express/Mongoose; data lives in MongoDB.

## Requirements

- Node.js 20.19+ or 22.12+ and npm
- MongoDB configured as a replica set (transactions require it)
- A modern browser; browser geolocation requires a secure context or localhost

## Install and run

1. Run `npm install` at the project root.
2. Start MongoDB and initialize the replica set as described below.
3. Copy `backend/.env.example` to `backend/.env`. Replace `JWT_SECRET` with a long random value. Do not commit `.env`.
4. Run `npm run seed:sectors --workspace=backend`. To create demo users, set `SEED_CLIENT_PASSWORD` and `SEED_TECH_PASSWORD` in your private environment, then run `npm run seed:users --workspace=backend`. Run `npm run seed:demo --workspace=backend` for the presentation data.
5. Run `npm run dev:backend` and `npm run dev:frontend` in separate terminals.
6. Open `http://localhost:5173`. The API health endpoint is `http://localhost:5000/api/health`.

The demo seed is additive and idempotent. It never removes existing users or project records. It creates two clients, two technicians, six sites, and ten breakdowns if they are absent. The two resolved demo breakdowns demonstrate 30 and 90 minute resolution times. A technician must mark themselves available before they appear in the client's nearby search.

### Docker replica set

`compose.yaml` publishes the container's MongoDB port 27017 on host port **27018**. Start it with `docker compose up -d mongodb`. On first use, run `docker exec -it geoassist-mongodb mongosh`, then enter:

```javascript
rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "localhost:27017" }] })
rs.status().myState // 1 means primary
```

Use `mongodb://127.0.0.1:27018/geoassist?directConnection=true` in `backend/.env` when connecting from the host. The direct connection is needed because the container advertises its internal port. Keep the Docker volume to preserve data. For local integration tests, a separate single-node replica set on port 27018 also works; do not point tests at a database with user data.

If MongoDB is installed directly on Windows, it may run as a standalone service on port 27017. A standalone server cannot run GeoAssist's transactions. Configure a replica set or use the Docker setup above. Check `hello.setName` or `rs.status()` before testing transactions.

## Project map

| Location | Purpose |
| --- | --- |
| `frontend/src/App.jsx` | Login form |
| `frontend/src/AuthContext.jsx`, `Routes.jsx`, `Workspace.jsx` | Persistent session, role guards, URL routes, workspace data |
| `frontend/src/api.js`, `pages/` | Shared fetch service and client/technician screens |
| `backend/src/routes/` | API paths and authorization middleware |
| `backend/src/controllers/` | Validation, ownership checks, transactions, aggregation pipelines |
| `backend/src/models/` | Mongoose schemas, references, and geospatial indexes |
| `backend/src/seeds/`, `scripts/` | Additive demo seed, sector import, old-breakdown location backfill |
| `backend/tests/`, `frontend/tests/` | Isolated HTTP and browser integration tests |
| `learning-guide/` | Rebuild lessons, exercises, debugging, presentation guide |

`Breakdown` represents a reported intervention. Its `location` and `sector` copy the site's values when reported, preserving historical geography. `Mission` records technician assignment and lifecycle. `notes` and `history` are embedded on the breakdown. `User` and `Site` locations use GeoJSON `[longitude, latitude]`; Leaflet receives `[latitude, longitude]`. The editable UML sources are `diagramme-cas-utilisation.mmd`, `diagramme-cas-utilisation.puml`, `diagramme-cas-utilisation.drawio`, and `diagramme-classes-implementation.mmd` (the original class brief is preserved in `diagramme-classes.md`).

## API summary

See [API.md](API.md) for the full request/response contract and error cases.

Every protected route expects `Authorization: Bearer <JWT>`. Login returns a token and `{ id, name, email, role }`; `/auth/me` validates a restored session. IDs in ownership filters come from `req.user.userId`, never from request bodies.

| Method and path | Role | Purpose |
| --- | --- | --- |
| `POST /api/auth/login`, `GET /api/auth/me` | Public, signed in | Login and validate session |
| `GET /api/sectors`, `GET /api/sectors/:id` | Public | Active sector list and sector detail |
| `GET/POST /api/sites`, `GET/PATCH/DELETE /api/sites/:id` | Client | Own sites; delete fails with 409 if breakdowns exist |
| `GET/POST /api/breakdowns`, `GET /api/breakdowns/:id` | Client | Own breakdowns; list supports `status` and `sector` query filters |
| `PATCH /api/breakdowns/:id/cancel`, `GET /api/breakdowns/:id/technicians` | Client | Cancel pending report; nearest five available technicians within 5 km |
| `POST /api/breakdowns/:id/notes` | Owner client or assigned technician | Add 1–1000 character note while open |
| `PATCH /api/technicians/location`, `PATCH /api/technicians/availability` | Technician | GeoJSON position and availability |
| `GET /api/technicians/nearby-breakdowns?radiusKm=5` | Technician | Up to five pending reports, radius 0.1–50 km |
| `GET/POST /api/missions`, `GET /api/missions/:id` | Role dependent | Own missions; client assigns via POST |
| `POST /api/missions/claim` | Technician | Claim nearby pending breakdown with `{ breakdownId, radiusKm }` |
| `PATCH /api/missions/:id/accept|reject|start|complete` | Assigned technician | Valid lifecycle transitions |
| `GET /api/statistics/sectors?start=YYYY-MM-DD&end=YYYY-MM-DD` | Client | Report counts, completions, mean resolution minutes by sector |

Example request body for a site:

```json
{"name":"Warehouse","address":"Nador","sector":"<sector ObjectId>","location":{"type":"Point","coordinates":[-2.93,35.17]}}
```

`POST /api/breakdowns` accepts `{ "title", "description", "site", "priority" }`. `POST /api/missions` accepts `{ "breakdownId", "technicianId" }`. Dates in statistics filter by report creation date, inclusive on both calendar endpoints in UTC. An average is `null` when a sector has no resolved breakdown with a completion time. `$geoNear` performs distance filtering using `2dsphere`; the statistics pipeline uses `$match`, `$lookup`, `$group`, `$avg`, and `$project`. Existing breakdowns can be backfilled safely with `npm run backfill:locations --workspace=backend` after a backup.

## Verification

Run `npm run test:integration --workspace=backend` against a local replica set on port 27018, `npm run test:browser --workspace=frontend` with Chrome installed, and `npm run build --workspace=frontend`. Both tests create uniquely named databases, remove only those test databases, and leave project data untouched. Browser screenshots and the detailed outcome are in `test-result/`.

## Brief checklist

The Jira GEO backlog is the available source for acceptance criteria. Its original PDF/cahier des charges was not present in this repository; differences between that source and this existing five-model architecture are documented in `FINAL-REPORT.md`.

- [x] Role-aware JWT login, session restoration, route guards, and URL routing
- [x] Client sites, breakdowns, nearby technician assignment, notes, history, missions
- [x] Technician availability, browser/manual location, nearby search, claim, mission lifecycle
- [x] Leaflet sector GeoJSON, sites, technician and breakdown markers, popups, list fallback
- [x] MongoDB `$geoNear` and sector/time statistics with 30/90 minute verification
- [x] Isolated backend integration and browser smoke tests; production build
- [ ] Original PDF requirements and Jira status updates independently verified
- [ ] Live Docker Desktop demonstration on this machine (the Docker daemon was unavailable during verification)
