# 01 — Project architecture

1. **What:** `frontend/` is React/Vite, `backend/` is Express/Mongoose, and `compose.yaml` describes MongoDB. Five collections matter: users, sectors, sites, breakdowns, missions.
2. **Why:** The browser needs responsive forms and maps; the API owns validation, permissions, transactions, and queries; MongoDB stores shared state.
3. **How:** `frontend/src/main.jsx` mounts `Routes.jsx` inside `AuthProvider`. `Workspace.jsx` loads role-specific data through `apiRequest`. `backend/src/app.js` mounts each router; controllers call Mongoose models.
4. **Prerequisites:** Know HTTP methods/statuses, JavaScript modules, objects/arrays, React components, and MongoDB documents.
5. **Files:** Start at `frontend/src/main.jsx`, then `Routes.jsx`, `Workspace.jsx`, `api.js`, `backend/src/app.js`, `routes/`, `controllers/`, `models/`.
6. **Steps:** Trace one request first: login → saved session → sites GET → `authenticate` → `authorize("client")` → `getAllSites` → `Site.find({client:userId})` → JSON → React state. Then trace a write.
7. **Snippet:** `app.use("/api/sites", siteRoutes)` in `backend/src/app.js` adds the prefix to `router.get("/")`, making `GET /api/sites`. `req.params.id` comes from `/:id`; `req.query` comes after `?`; `req.body` comes from JSON.
8. **Data flow:** A site form passes values to `perform` via props; `perform` calls `apiRequest`, updates a notice, and refreshes arrays. The API checks ownership and saves the document. React rerenders from new state.
9. **Alternative:** Each page could call `fetch` directly. A shared `api.js` keeps JSON, Bearer headers, and error handling consistent without a large framework.
10. **Mistakes:** Calling `/sites` without `/api`, using `GET` for a mutation, or assuming a MongoDB ObjectId in a URL automatically proves ownership.
11. **Debug:** Check browser Network method/URL/status, then Express route, middleware order, controller filter, MongoDB document, and finally React state.
12. **Practice:** Commit small, reversible changes; use `.env.example` for names and `.env` for private values. Never log connection strings or passwords.
13. **Docs/search:** [Express routing](https://expressjs.com/en/guide/routing.html), [Mongoose models](https://mongoosejs.com/docs/models.html). Search `Express req params query body`.
14. **Exercise:** Draw the actual flow for `PATCH /api/sites/:id` with every function and the data passed between them.
15. **Teacher question:** Why must ownership be checked on the server even when the client UI hides another person's sites?
