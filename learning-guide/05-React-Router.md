# 05 — React Router

1. **What:** `Routes.jsx` defines `/login`, `/client/*`, `/technician/*`, `/unauthorized`, and a 404 route. `Workspace.jsx` uses the URL path for its active page.
2. **Why:** The previous `useState("overview")` navigation lost its place on refresh and could not support direct links or browser history.
3. **How:** `main.jsx` wraps the app in `BrowserRouter`. `ProtectedWorkspace` waits for authentication, redirects guests to login, and sends the wrong role to an unauthorized page.
4. **Prerequisites:** URL paths, route matching, history, component props, `Navigate`, `useLocation`, and `useNavigate`.
5. **Files:** `frontend/src/main.jsx`, `Routes.jsx`, `Workspace.jsx`, `App.jsx`.
6. **Steps:** Mount the router → define public route → make a guard → map role paths → derive current page from the URL → replace navigation callbacks with `navigateTo`.
7. **Snippet:** `if (!session) return <Navigate to="/login" replace />;` prevents a protected page from rendering for a guest. `replace` avoids adding a useless redirect entry to browser history.
8. **Data flow:** A sidebar button calls `navigate("sites")`; `Workspace` constructs `/client/sites`; React Router changes the URL and `useLocation` causes the site page to render.
9. **Alternative:** State-only navigation works for a small demo but cannot handle deep links. A data router could add loaders; declarative routes fit this app's existing `useEffect` data loading.
10. **Mistakes:** Checking a role only in the sidebar, allowing `/technician/map` for a client, forgetting the `*` on role routes, or rendering a page before session restoration completes.
11. **Debug:** Type a deep URL manually, reload it, use browser Back, and inspect `location.pathname` plus `session.user.role`.
12. **Practice:** Redirect for convenience; still keep Express `authenticate` and `authorize` on the API.
13. **Docs/search:** [React Router declarative routing](https://reactrouter.com/start/declarative/routing). Search `React Router BrowserRouter Navigate protected route`.
14. **Exercise:** Add a harmless `/client/help` page in a practice branch, test a deep link and wrong-role access, then remove it.
15. **Teacher question:** Why does a client who manually types `/technician/map` still fail to access technician API data?
