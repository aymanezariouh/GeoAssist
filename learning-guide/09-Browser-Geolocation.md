# 09 — Browser geolocation

1. **What:** `TechnicianToolsPage.jsx` offers “Use browser location” and manual longitude/latitude inputs. Both paths end at the existing `PATCH /api/technicians/location` route.
2. **Why:** Permission can be denied, devices can lack a location sensor, and a browser position may be inaccurate.
3. **How:** `navigator.geolocation.getCurrentPosition` fills controlled input state; it does not automatically publish the position. The user reviews it and submits. The error callback explains the manual fallback.
4. **Prerequisites:** Browser permissions, callbacks, controlled forms, `useState`, and GeoJSON coordinate order.
5. **Files:** `frontend/src/pages/TechnicianToolsPage.jsx`; `backend/src/controllers/technicianController.js`, `models/User.schema.js`.
6. **Steps:** Check the API exists → set a locating state → call browser API with a timeout → map `coords.longitude` to the first input and `coords.latitude` to the second → show errors → submit to backend.
7. **Snippet:** `setLongitude(String(coords.longitude)); setLatitude(String(coords.latitude));`. The request later builds `coordinates: [Number(longitude), Number(latitude)]`.
8. **Data flow:** The device produces a browser position; React holds it as input strings; `perform` sends numbers; Express validates bounds; Mongoose stores `techDetails.lastGeoJSON` and `positionUpdatedAt` together.
9. **Alternative:** Automatic posting is faster but can publish an inaccurate position without review. The chosen design gives the technician control.
10. **Mistakes:** Calling geolocation on page load before user intent, swapping coordinates, using `0` as “missing,” or leaving the form unusable after denial.
11. **Debug:** Check browser site permission and HTTPS/localhost, inspect the two input values, then inspect the PATCH JSON and its 400 response if validation fails.
12. **Practice:** Ask for location only when needed and let users correct it. Do not print precise user locations in logs.
13. **Docs/search:** [MDN Geolocation API](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API/Using_the_Geolocation_API). Search `getCurrentPosition permission denied timeout`.
14. **Exercise:** Simulate denied permission in browser settings, then enter coordinates manually and verify nearby search succeeds.
15. **Teacher question:** Why do we store `positionUpdatedAt` with the GeoJSON point?
