# 11 — Statistics dashboard

1. **What:** `StatisticsPage.jsx` shows each sector's total reports, completed reports, and average resolution minutes, filtered by optional report date range.
2. **Why:** Clients need a quick view of interventions by sector and period. The server must exclude other clients' data.
3. **How:** A `useEffect` calls `GET /api/statistics/sectors` when `filters` or `token` change. Local date inputs only update the applied filters on submit. The page renders loading, error, empty, and data states.
4. **Prerequisites:** `useState`, `useEffect`, dependency arrays, `URLSearchParams`, async requests, and aggregation results.
5. **Files:** `frontend/src/pages/StatisticsPage.jsx`, `Workspace.jsx`, `api.js`; `backend/src/routes/statisticsRoutes.js`, `controllers/statisticsController.js`.
6. **Steps:** Add protected endpoint → test 30/90 case → add client navigation → build date form → call endpoint → render rows → handle no data/error → test mobile width.
7. **Snippet:** `const params = new URLSearchParams(); if (filters.start) params.set("start", filters.start);` sends only selected dates. The API validates calendar format and order.
8. **Data flow:** Date inputs become query parameters, middleware attaches the JWT user ID, aggregation returns an array, and each card renders a sector name plus counts and mean.
9. **Alternative:** A chart library could add visual complexity; small cards make the three required values easier to explain and are readable on phones.
10. **Mistakes:** Re-fetching on every keystroke without applying, treating `null` as 0 minutes, hiding an API error behind an empty state, or calculating stats from client-side lists that may be incomplete.
11. **Debug:** Inspect generated query string and API response, run the endpoint with known test data, and verify `filters` changes only on Apply/Clear.
12. **Practice:** Put business calculations in the API and label units in the UI. An empty result is meaningful, not a crash.
13. **Docs/search:** [React effects](https://react.dev/reference/react/useEffect), [URLSearchParams](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams). Search `React useEffect fetch AbortController`.
14. **Exercise:** Add a date range that excludes every sample report. Confirm the empty state, then clear filters and verify the cards return.
15. **Teacher question:** Why does changing a date input alone not immediately alter the statistics?
