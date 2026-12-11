# GeoAssist API contract

Base URL: `http://localhost:5000/api`. Send JSON bodies with `Content-Type: application/json`. Protected routes require `Authorization: Bearer <token>`. Never pass a user ID to prove ownership: the API uses the verified JWT claim `req.user.userId`.

The API responds with JSON for normal success and errors. Common errors: 400 invalid input/JSON, 401 missing or invalid/expired JWT, 403 wrong role, 404 missing or unowned resource, 409 business conflict, 500 server failure. An unrecognized `/api` path returns 404 JSON. The exact message is suitable for display but should not be used as a machine-readable status code.

## Public/authentication

| Method/path | Request | Success |
| --- | --- | --- |
| `GET /health` | None | `{ "status": "ok", "app": "GeoAssist API" }` |
| `POST /auth/login` | `{ "email": "...", "password": "..." }` | `{ "token": "<JWT>", "user": { "id", "name", "email", "role" } }` |
| `GET /auth/me` | Bearer token | `{ "user": { "id", "name", "email", "role", "techDetails" } }` |
| `GET /sectors` | None | `{ "sector": [sector, ...] }`; excludes inactive sectors |
| `GET /sectors/:id` | Sector ObjectId path parameter | `{ "ourSector": sector }` |

Login normalizes email to lowercase. `/auth/me` validates a restored session against the current user document. `techDetails` may contain a last GeoJSON point and availability; the password hash is never returned.

## Client site routes

All paths below require a client token. `GET /sites` returns `{ "sites": [...] }` with populated sector name/code. `GET /sites/:id` returns `{ "site": {...} }` for the owner only.

`POST /sites` creates a site (201):

```json
{
  "name": "Warehouse",
  "address": "Nador",
  "sector": "<sector ObjectId>",
  "location": { "type": "Point", "coordinates": [-2.93, 35.17] }
}
```

The point must be inside the selected active sector. GeoJSON coordinates are `[longitude, latitude]`, both finite and within world bounds. `PATCH /sites/:id` accepts only a nonblank `name` and/or `address` and returns `{ "site": updatedSite }`. `DELETE /sites/:id` returns 200 for an unused site and 409 when any breakdown references it. Both paths enforce ownership; location/sector are intentionally not editable through PATCH.

## Client breakdown routes

`POST /breakdowns` (201) accepts `{ "title": "Pump failure", "description": "...", "site": "<site ObjectId>", "priority": "medium" }`. Priority is `low`, `medium`, or `high`. The site must belong to the client and its sector must remain active. The API copies its point and sector into the breakdown, creates a `pending` history event, and returns `{ "breakdown": {...} }`.

`GET /breakdowns` returns `{ "breakdowns": [...] }`, with optional combined `status` and `sector` query parameters. `GET /breakdowns/:id` returns a populated owned breakdown. `PATCH /breakdowns/:id/cancel` needs no body; only a pending breakdown can be cancelled. `GET /breakdowns/:id/technicians` returns `{ "technicians": [...] }`, nearest first, at most five available technicians within 5 km. Each technician includes `distance` in **meters** and a GeoJSON point for the map.

`POST /breakdowns/:id/notes` accepts `{ "text": "Please inspect the pump" }` (1–1000 characters) and returns the updated breakdown with 201. The author and timestamp come from the server. The owning client or assigned technician can write while the report is open; resolved/cancelled reports are read-only.

## Technician routes

`PATCH /technicians/location` accepts `{ "coordinates": [-2.93, 35.17] }`, validates the point, and updates GeoJSON plus `positionUpdatedAt`. `PATCH /technicians/availability` accepts `{ "availability": true }`; the server refuses availability=true during an active mission. Both return `{ "technician": {...} }` without the password hash.

`GET /technicians/nearby-breakdowns?radiusKm=5` requires an available technician with a stored point and no active mission. Radius must be 0.1–50 km. It returns `{ "breakdowns": [...] }`, nearest first, maximum five pending reports. Each row includes `distanceKm`. A search result is only a snapshot; claim rechecks all conditions.

## Missions

`GET /missions` returns only missions owned by the client or assigned to the technician, depending on JWT role. `GET /missions/:id` has the same ownership rule. Both populate the related breakdown, technician, and client names.

| Method/path | Role/body | Success/transition |
| --- | --- | --- |
| `POST /missions` | Client; `{ "breakdownId", "technicianId" }` | 201; pending breakdown → assigned, nearby available technician reserved |
| `POST /missions/claim` | Technician; `{ "breakdownId", "radiusKm": 5 }` | 201; same atomic reservation after server-side radius recheck |
| `PATCH /missions/:id/accept` | Assigned technician | pending mission → accepted |
| `PATCH /missions/:id/reject` | Assigned technician | pending → rejected; breakdown returns to pending; technician freed |
| `PATCH /missions/:id/start` | Assigned technician | accepted → in_progress; `startedAt` set |
| `PATCH /missions/:id/complete` | Assigned technician | in_progress → completed; breakdown resolved; `completedAt`/`resolvedAt` set; technician freed |

Invalid transitions and stale assignments return 409. Assignment and lifecycle updates use transactions so linked documents either commit together or roll back together. History records server actor/date. Reassignment after a rejection creates a new mission record linked to the same breakdown.

## Sector statistics

`GET /statistics/sectors?start=2026-12-01&end=2026-12-11` requires a client token. Dates are optional, strict `YYYY-MM-DD`, inclusive UTC days applied to **report creation** time. The response is:

```json
{
  "statistics": [
    { "sectorId": "<sector ObjectId>", "sectorName": "Nador sector", "total": 3, "completed": 2, "averageMinutes": 60 }
  ]
}
```

The pipeline isolates the client with `$match`, joins legacy site/mission data if snapshot fields are missing, groups by sector, calculates mean resolution time only from completed reports, and projects the final values. A sector with reports but no completed duration has `averageMinutes: null`. Historical sectors remain in results even if currently inactive. No other client's rows are included.
