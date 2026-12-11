# 02 — Backend fixes and rules

1. **What:** We normalized login email, added `/auth/me`, copied site geography into each breakdown, kept assignment and site deletion transactional, and aligned authenticated IDs on `req.user.userId`.
2. **Why:** The earlier `id`/`clientId`/`userId` mismatch caused legitimate mission operations to miss records. Concurrent assignment or deletion could leave inconsistent data without transactions.
3. **How:** `authController.login` signs `{ userId, role }`; `authMiddleware.authenticate` verifies it; controllers use `req.user.userId`. `withTransaction` commits all related writes together or rolls them all back.
4. **Prerequisites:** JWT claims, Express middleware, Mongoose queries, MongoDB replica sets, and atomic writes.
5. **Files:** `backend/src/controllers/authController.js`, `missionController.js`, `siteController.js`, `breakdownController.js`, `config/db.js`, `compose.yaml`.
6. **Steps:** Read login payload → middleware → ownership query. Then follow `assignMission`: conditionally change pending breakdown, reserve available technician, verify distance, create mission, commit.
7. **Snippet:** `const clientId = req.user.userId;` is the safe owner source. `Site.findOne({ _id: id, client: clientId })` combines identity and resource ID. For writes, `session.withTransaction(async () => { ... })` makes rollback possible.
8. **Data flow:** Browser sends Bearer token; middleware sets `req.user`; controller never trusts `clientId` from the request body. Mongoose writes breakdown, user, and mission within a session.
9. **Alternative:** A single write cannot represent all three assignment updates. MongoDB transactions preserve consistency; the replica set is therefore a requirement, including in local development.
10. **Mistakes:** Using `req.user.id`, changing `status` before checking technician availability, calling `DELETE` with `PATCH`, sending malformed JSON, or swapping longitude and latitude.
11. **Debug:** Log only safe identifiers/statuses; inspect HTTP status and controller branch. A 409 means a business conflict. Use the isolated integration test to reproduce concurrency/rollback problems.
12. **Practice:** Keep server errors useful without printing secrets. Review every mutation for authorization, input validation, and transaction scope.
13. **Docs/search:** [JWT verify](https://github.com/auth0/node-jsonwebtoken#jwtverifytoken-secretorpublickey-options-callback), [Mongoose transactions](https://mongoosejs.com/docs/transactions.html). Search `MongoDB replica set transaction write conflict`.
14. **Exercise:** In a practice branch, make assignment fail after reserving the technician; prove the transaction leaves both records unchanged.
15. **Teacher question:** Why does the API use `req.user.userId` instead of a `clientId` sent by React?
