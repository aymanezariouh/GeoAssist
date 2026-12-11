# 06 — Client interface

1. **What:** Clients list/create/edit/delete eligible sites, report/cancel breakdowns, filter and view them, find nearby technicians, assign missions, add notes, and view history/progress.
2. **Why:** The client must move a site issue from report through resolution while seeing only their own records.
3. **How:** `Workspace` loads four arrays in parallel. `SitesPage` and `BreakdownsPage` hold form/selection state; `perform` sends mutations then refreshes. `MissionsPage` displays mission statuses.
4. **Prerequisites:** Props, callback functions, controlled forms, `useState`, immutable object updates, effects, HTTP methods, Mongoose references.
5. **Files:** `frontend/src/Workspace.jsx`, `pages/SitesPage.jsx`, `BreakdownsPage.jsx`, `MissionsPage.jsx`; backend `siteRoutes.js`, `breakdownRoutes.js`, `missionRoutes.js` and matching controllers.
6. **Steps:** Load sectors → choose a sector and point → POST site → POST breakdown with that site ID → GET nearby technicians → POST mission → follow status.
7. **Snippet:** `setForm((current) => ({ ...current, [field]: value }))` copies the old object and changes one field. Mutating `current[field]` directly may not cause a correct React rerender.
8. **Data flow:** A selected sector fills anchor coordinates. The site request sends `[longitude, latitude]`; Express checks sector containment and owner. Breakdown creation copies site geography into the breakdown, so later maps/statistics use the report location.
9. **Alternative:** Optimistically append a new site to the array. This app refreshes from the server after success, which is simpler and avoids showing data that a transaction later rejected.
10. **Mistakes:** Passing site name instead of ObjectId, assuming browser validation replaces API validation, deleting a site with reports, or treating the technician list as a reservation before assignment succeeds.
11. **Debug:** Read the page error banner, inspect request body/status, verify the `client` field in MongoDB, and check if `perform` returned `null` before clearing a form.
12. **Practice:** Confirm destructive actions and display 409 conflicts without hiding them. Keep list/detail/empty states meaningful.
13. **Docs/search:** [React state](https://react.dev/reference/react/useState), [Mongoose populate](https://mongoosejs.com/docs/populate.html). Search `React controlled form immutable state`.
14. **Exercise:** In a practice copy, implement site editing using only name and address. Verify that the detail card updates after the server response and blank values fail.
15. **Teacher question:** How does a breakdown's populated `site` differ from its stored `site` ObjectId?
