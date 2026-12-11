# 13 — Common bugs and solutions

1. **What:** This chapter records actual GeoAssist failure patterns from the history and the code changes.
2. **Why:** Recognizing the symptom → cause → fix chain is more useful than memorizing a final code block.
3. **How:** Reproduce a bug in an isolated test database, inspect the request and database state, apply the smallest correction, then rerun the relevant test.
4. **Prerequisites:** Browser Network tab, terminal logs, HTTP status, JWT payload, MongoDB documents, and Git diff.
5. **Files:** `authController.js`, `authMiddleware.js`, `missionController.js`, `siteController.js`, `api.js`, `MapPage.jsx`, and the integration tests.
6. **Steps:** Read the error → identify frontend or backend boundary → compare method/path/body → inspect middleware → inspect controller filter → inspect stored data → add a regression assertion.
7. **Snippet:** The token contains `userId`, so controllers must read `req.user.userId`. A query using `req.user.id` silently filters with `undefined` and can look like an ownership failure.
8. **Data flow:** A bad method fails at the router; malformed JSON fails before the controller; a valid request with a bad JWT fails in middleware; a coordinate reversal may pass shape validation but place a point far away.
9. **Alternative:** Broadly rewriting a component can hide the root cause. Trace one request and fix the precise mismatch.
10. **Mistakes and fixes:**

   | Symptom | Cause | Fix/check |
   | --- | --- | --- |
   | Mission says unavailable for its owner | `id`/`clientId`/`userId` mismatch | Use verified `req.user.userId`; assert ownership flow |
   | 404/405 on a valid-looking action | Wrong HTTP method/path | Compare `apiRequest` call with Express router |
   | 400 JSON parse error | Invalid JSON or double stringification | Send an object to `apiRequest`; it calls `JSON.stringify` once |
   | Site outside sector or marker in wrong place | Longitude/latitude reversed | Store GeoJSON `[lon, lat]`; convert only for Leaflet |
   | Transaction error on localhost | Standalone MongoDB | Initialize replica set and verify primary |
   | Login disappears on refresh | React-only session state | Restore from localStorage and validate `/auth/me` |
   | Edit/delete targets the first site after adding another | Workspace unmounted pages during refresh | Keep current page mounted after first load; preserve local selected ID |
   | Two assignments or partial reserve | Separate writes without transaction/condition | Use conditional writes within `withTransaction` |

11. **Debug:** Never print passwords, JWTs, or full connection URIs. Print a safe route name/status and use the isolated test to inspect document fields.
12. **Practice:** Make a test fail for each bug before fixing it when possible. Keep commit messages descriptive.
13. **Docs/search:** [Express error handling](https://expressjs.com/en/guide/error-handling.html), [MongoDB GeoJSON](https://www.mongodb.com/docs/manual/reference/geojson/). Search the exact error text plus the library name.
14. **Exercise:** Deliberately swap latitude/longitude in a practice-only request. Predict whether validation or the sector containment check catches it; then test.
15. **Teacher question:** How can an incorrect JWT property name mimic a 404 even when the record exists?
