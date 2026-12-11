# 03 — React API service

1. **What:** `frontend/src/api.js` exports `API_BASE` and `apiRequest` for all API requests.
2. **Why:** One function avoids inconsistent headers, JSON parsing, and error messages across pages.
3. **How:** It builds `fetch(`${API_BASE}${path}`)`, adds `Authorization` for a token, stringifies a provided body, parses JSON, and throws on a non-2xx response.
4. **Prerequisites:** Promises, `async/await`, `fetch`, HTTP status codes, JSON, and ES modules.
5. **Files:** `api.js`, `Workspace.jsx` (`perform` and initial loads), `App.jsx` (login), `StatisticsPage.jsx` (filtered GET).
6. **Steps:** Create the base URL → send the method and headers → parse response → throw useful errors → call it from a component → update state only after success.
7. **Snippet:** `apiRequest("/missions", { token, method: "POST", body: { breakdownId, technicianId } })`. `body` is encoded once in `apiRequest`; passing an already stringified JSON value would encode it twice.
8. **Data flow:** A page receives `perform` as a prop from `Workspace`. The page calls it in an event handler. `perform` uses `apiRequest`, then increments `refreshKey`; the effect fetches fresh arrays.
9. **Alternative:** A library such as Axios could do this, but native `fetch` is enough for this API and easier to study.
10. **Mistakes:** Forgetting `await`, using `GET` for `PATCH`, sending `Content-Type` without a body, assuming `fetch` rejects on a 400, or putting the token in the URL.
11. **Debug:** Check the Network tab's method, URL, request body, response body, and status. Compare the exact path with `backend/src/routes/`.
12. **Practice:** Keep one API boundary and let the server provide validation; UI validation improves feedback but cannot replace server validation.
13. **Docs/search:** [MDN fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch), [HTTP methods](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods). Search `fetch response ok error json`.
14. **Exercise:** Add a small button that calls `GET /api/auth/me`, renders the returned role, and handles an expired token.
15. **Teacher question:** Why does `fetch` need an explicit `response.ok` check?
