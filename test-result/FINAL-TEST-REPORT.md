# GeoAssist final test report — 2026-12-11 UTC

## Environment and data safety

Node.js 24.11, MongoDB 9.0 local single-node replica set `rs0` on 127.0.0.1:27018, Chrome headless, Vite 6.4.6. The ordinary Windows MongoDB service on port 27017 is standalone and was not used for transaction tests. HTTP/browser tests created uniquely named `geoassist_test_*` and `geoassist_browser_*` databases and dropped only their own databases. The seed check used a uniquely named `geoassist_seed_test_*` database and removed it after checking counts. Project data was not deleted.

## Passed

| Check | Command or evidence | Result |
| --- | --- | --- |
| API health on configured backend | `npm run start --workspace=backend`; `GET http://127.0.0.1:5000/api/health` | 200, `status: ok` |
| HTTP integration | `npm run test:integration --workspace=backend` | 1 suite passed; real Express routes and MongoDB transactions |
| Client/technician login | HTTP test | Mixed-case email normalized; both roles receive JWT; `/auth/me` returns current user |
| Unauthorized and wrong role | HTTP test | Missing, invalid, expired JWT → 401; technician sites request → 403; wrong client resources → 404 |
| Invalid input and methods | HTTP test | Wrong password 401; malformed JSON 400 JSON response; bad point 400; note over 1000 chars 400; radius/date errors 400 |
| Site and breakdown ownership | HTTP test | Own create/edit/report succeed; other client cannot read/report on the site; site with breakdown cannot be deleted |
| Geospatial search | HTTP test | Client sees two nearby available technicians; 1 km technician search excludes a distant breakdown; invalid radius rejected |
| Assignment transaction | HTTP test | Invalid technician leaves breakdown pending; out-of-radius claim leaves it pending; valid assignment creates mission |
| Concurrent assignment | HTTP test | Two technicians raced for one pending breakdown; exactly one 201 and one 409; exactly one mission stored |
| Mission lifecycle | HTTP test | Complete-before-start and wrong technician return 409; accept → start → complete updates client-visible breakdown; rejection resets breakdown and allows reassignment |
| Notes and history | HTTP test | Owner note succeeds; other client denied; closed report rejects note; resolved history recorded |
| Sector statistics | HTTP test | Separate sector with 30 min, 90 min, one open report returns total 3, completed 2, average 60 min; other client sees no data |
| Inactive sector rules | HTTP test | Inactive sector omitted from public list; new site/report in it rejected; historical rows retained |
| Browser session and routes | `npm run test:browser --workspace=frontend` | Login, refresh restoration, wrong-role redirect, logout, second refresh, and invalid saved token redirect passed |
| Browser client site forms | Browser test | Client created, edited, and deleted an unused site through the UI; confirmation dialog accepted |
| Browser technician flow | Browser test | Technician entered location, became available, found and claimed nearby work, accepted, started, completed; client saw resolved report after sign-in |
| Browser map/mobile/desktop | Browser test and `mobile-client.png`/`desktop-client.png` | Leaflet sector, marker, popup and text list render; no horizontal overflow at 390 or 1280 px; no page errors |
| Browser location fallback | Browser test | Denied browser geolocation showed manual input guidance; manually entered point saved successfully |
| Production build | `npm run build --workspace=frontend` | Passed |
| Syntax, Compose syntax, whitespace | `node --check`, `docker compose config --quiet`, `git diff --check` | Passed |
| Additive seed | Sector import → user seed → demo seed twice in isolated DB | 4 users, 13 sectors, 6 sites, 10 breakdowns after both runs |

## Failed attempts that were corrected

- The first seed verification shell command interpolated a PowerShell variable incorrectly and connected to a temporary database named `=true`. Its record counts were correct, but the safety guard stopped cleanup. I inspected that database on the new temporary replica set, verified its collections, removed only that isolated database, fixed the command, and reran the seed check successfully.
- A malformed JSON integration check initially returned 400 but made Express print a stack trace. `backend/src/app.js` now returns a clean JSON 400 response; the final rerun passed.
- An extended browser check found that `Workspace` unmounted the active page during refresh, losing its selected site. A newly created site could then be followed by an edit/delete of the first site. `Workspace` now keeps the page mounted after its first successful load; the create/edit/delete browser flow passes.

## Not executed or not established

- Docker Desktop's daemon was unavailable (`docker compose ps` could not connect). The Compose file syntax was checked; the actual container startup and its own replica initialization were **not** verified here. A separate local replica set successfully ran every transaction test.
- The original brief PDF/cahier des charges and any prior `test-result` directory were absent from the repository. Jira GEO criteria were reviewed. Exact PDF-only requirements cannot be asserted as passed.
- External OpenStreetMap tiles did not load in the mobile capture, so the screenshot shows the map's marker/GeoJSON layer and the text fallback on a gray tile background. Tile network availability was not established.
- The browser test covers both roles' core workflow and one mobile map, not every form at every viewport.
- No production hosting, real-device GPS, or multi-user load test was executed.
