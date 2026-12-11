# 04 — AuthContext and JWT

1. **What:** `AuthProvider` shares `{ session, checking, login, logout }`, stores a client session in `localStorage`, and validates it on reload with `GET /api/auth/me`.
2. **Why:** The old `App.jsx` kept login only in component state, so refresh signed the user out. Child routes need the same identity.
3. **How:** `createContext` defines a shared value. `useAuth()` reads it. On startup, `readSavedSession()` parses storage; a `useEffect` calls `/auth/me`; a 401 dispatch from `apiRequest` clears the session.
4. **Prerequisites:** React context, state, effects, browser storage, JWT structure, token expiry, and Bearer headers.
5. **Files:** `frontend/src/AuthContext.jsx`, `Routes.jsx`, `App.jsx`, `api.js`; `backend/src/controllers/authController.js`, `middlewares/authMiddleware.js`.
6. **Steps:** Understand server login first. Then inspect `AuthProvider` around routes, the login call, `localStorage.setItem`, restoration effect, logout, and protected route.
7. **Snippet:** `const nextSession = { token: data.token, user: data.user }; localStorage.setItem(storageKey, JSON.stringify(nextSession)); setSession(nextSession);`. Both storage and React state change because storage alone does not rerender components.
8. **Data flow:** Login credentials go only to `/auth/login`; the server checks the hash and signs `{ userId, role }`. The browser sends the token to protected routes. Middleware verifies it before the controller sees `req.user`.
9. **Alternative:** An HttpOnly cookie could reduce JavaScript access to tokens but would require cookie/CORS/CSRF design not in this existing API. This version follows the specified localStorage approach. Keep token lifetime short and do not paste tokens into logs.
10. **Mistakes:** Storing a password, treating decoded JWT text as verified, forgetting to clear storage on logout, or putting an effect dependency on a changing object so validation loops.
11. **Debug:** Inspect Network for `/auth/me` and 401, inspect storage key presence without sharing its value, verify middleware runs before role authorization, and check whether a route was entered while `checking` is true.
12. **Practice:** Treat browser route guards as UX. The server must still authenticate and authorize every private endpoint.
13. **Docs/search:** [React context](https://react.dev/reference/react/createContext), [React effects](https://react.dev/reference/react/useEffect), [JWT](https://jwt.io/introduction). Search `Bearer token 401 expired JWT`.
14. **Exercise:** Rebuild login, refresh restoration, and logout in a practice app. Prove that refresh keeps a valid session and an expired token returns to login.
15. **Teacher question:** What is the difference between a React context value and a JWT claim? Which one can the server trust?
