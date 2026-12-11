# 10 — MongoDB aggregations

1. **What:** The two backlog aggregation tasks are technician proximity via `$geoNear` (GEO-30) and client statistics by sector/time via `$match`, `$group`, `$avg`, `$project` (GEO-44).
2. **Why:** The database can filter by spherical distance and aggregate many reports more accurately and efficiently than pulling all records into React.
3. **How:** `getNearbyBreakdowns` starts its pipeline with `$geoNear` on `Breakdown.location` and limits five pending reports. `sectorStatistics` filters by JWT client and report date, joins old records' site/mission data, groups by sector, and calculates a mean only for resolved reports.
4. **Prerequisites:** GeoJSON Point, `2dsphere`, pipeline stages, dates, ObjectIds, `$lookup`, `$cond`, and null averages.
5. **Files:** `backend/src/controllers/technicianController.js`, `statisticsController.js`, `models/breakdown.schema.js`, `scripts/backfillBreakdownLocations.js`.
6. **Steps:** Copy site geography at report creation → create `2dsphere` index → require technician position/availability → write `$geoNear` first → convert meters to km. For statistics, validate date strings → `$match` client/date → derive sector/completion → `$group` counts and average → `$project` response.
7. **Snippet:** `{ $geoNear: { near: technician.techDetails.lastGeoJSON, key: "location", distanceField: "distanceMeters", maxDistance: radiusKm * 1000, spherical: true, query: { status: "pending" } } }`. `$geoNear` must be the first pipeline stage.
8. **Data flow:** A technician sends `radiusKm` in `req.query`, but identity and origin point come from the authenticated user in MongoDB. A client sends `start/end`; identity comes from JWT. Aggregation returns narrow JSON to React.
9. **Alternative:** Haversine in JavaScript could work for a tiny in-memory array but would require loading every report and cannot use MongoDB's spatial index. Assignment still rechecks one exact distance in JavaScript inside its transaction.
10. **Mistakes:** Using kilometers as `maxDistance` meters, averaging open reports as zero, grouping by current site sector after a move, omitting client `$match`, or forgetting old records lack copied location.
11. **Debug:** Check indexes with `getIndexes`, inspect a known stored Point, run the pipeline stage by stage, then test 30 and 90 minute completions plus one open report: total 3, completed 2, average 60.
12. **Practice:** Keep date boundaries explicit. Here `start` and `end` are UTC calendar days, inclusive for reports created on those days.
13. **Docs/search:** [MongoDB `$geoNear`](https://www.mongodb.com/docs/manual/reference/operator/aggregation/geoNear/), [aggregation pipeline](https://www.mongodb.com/docs/manual/core/aggregation-pipeline/), [Mongoose aggregate](https://mongoosejs.com/docs/api/aggregate.html). Search `MongoDB avg cond null unresolved`.
14. **Exercise:** Add one resolved 30-minute report, one resolved 90-minute report, and one open report in an isolated test DB. Derive 60 by hand, then assert the endpoint returns it.
15. **Teacher question:** Why is the mean `null` rather than `0` when no report has been completed?
