# Earlier GeoAssist frontend exercises

> These exercises were written before the completion pass. The current implementation includes the map, site editing, session restoration, and filters. Use the root `learning-guide/` for the current ordered rebuild plan.

The working path is **sign in → dashboard → site → breakdown → nearby technician → mission**. The client and technician pages use the real backend API. Start the backend and frontend using the commands in the root README, then sign in with a seeded account. Read `src/Workspace.jsx` first: it loads the data and gives every page a `perform` function for API actions.

## 1. Turn the map exercise into a real map

**Start in:** `src/pages/MapPage.jsx` and `src/workspace.css`.

The page already receives `sites`, including `site.location.coordinates` in `[longitude, latitude]` order. Add a map library of your choice, show one marker per site, and display the site's name and address when a marker is selected. Keep the located-sites list usable even if map tiles cannot load.

**Done when:** two different sites show two markers, selecting a marker displays the matching details, and the layout works on a narrow phone screen.

## 2. Add site editing

**Start in:** `src/pages/SitesPage.jsx`.

Add an Edit action to the selected site's detail card. Pre-fill a form with its name and address. Save changes with `perform(`/sites/${selectedSite._id}`, { method: "PATCH", body: { name, address } }, "Site updated.")`. The backend accepts these two fields for editing; sector and coordinates are not editable through this endpoint.

**Done when:** saving updates the list and detail card after the workspace refresh, and an empty name or address cannot be submitted.

## 3. Keep the login across refreshes

**Start in:** `src/App.jsx`.

The login currently lives only in React state, so a browser refresh signs you out. Store the `{ token, user }` session in `sessionStorage` after login, initialize React state from it, and clear storage on sign-out. Keep the token out of the URL and visible page text.

**Done when:** refreshing the dashboard keeps you signed in in the same tab, and signing out returns to the login form even after another refresh.

## 4. Add search and filters

**Start in:** `src/pages/BreakdownsPage.jsx`.

Add a text input and status filter above the list. Filter the loaded `breakdowns` array in memory by title, site name and status. If the selected breakdown is filtered out, show a clear empty detail state.

**Done when:** searching and filtering changes only the visible list, clearing the controls restores the full list, and an empty result has a useful message.

## How to check your work

Run `npm run build --workspace=frontend` after each task. Open the app with a client account for tasks 1, 2 and 4, and test task 3 with both client and technician accounts. The API returns useful errors for invalid coordinates, sites outside their sectors, and invalid mission status changes; display those errors rather than hiding them.
