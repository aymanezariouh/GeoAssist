# GeoAssist frontend design

## Direction

Use a calm, light operations interface where geography clarifies work. The user chose the [map and detail Pinterest dashboard](https://www.pinterest.com/pin/630644754105799298/) as the layout reference and the [green task dashboard](https://www.pinterest.com/pin/645492559129937278/) as the color reference. Adapt their organizing ideas to GeoAssist; use original components and assets.

The interface is for completing work. Keep actions, status, and ownership clear before adding decoration.

## Shipped login screen

- A two-column desktop composition pairs a map-led illustration with a focused white login panel.
- The map is explicitly labeled an illustrative preview. It explains the report → assign → resolve workflow without claiming to show live data.
- On narrow screens, the preview gives way to the form so the sign-in button appears within the initial phone viewport.
- The existing API connection state, login error, loading state, signed-in view, and sign-out action remain visible and functional.

## Reusable system

| Role | Value |
| --- | --- |
| Page ground | `#f3f6f1` |
| Main surface | `#ffffff` |
| Primary ink | `#183c2b` |
| Primary action | `#176947` |
| Highlight green | `#328a61` |
| Map ground | `#e8f0e9` |
| Input border | `#c6d8cb` |
| Success state | `#26764e` |
| Error text | `#913d2a` |

- Typography: `Avenir Next`, then `Trebuchet MS`, then Arial; dense, confident headings with restrained letter spacing; readable body copy with generous line height.
- Controls: 9px radius, clear labels, 51–52px touch targets, visible keyboard focus, and concise recovery messages.
- Surfaces: white working panels against a pale green ground; one strong green action per view. Use shadows sparingly and only to separate a useful layer.
- Status colors communicate meaning. Green indicates a confirmed good state; red is reserved for errors or critical work.

## Shipped workspace

- Client workspace: overview, sites, breakdowns, missions, and a map exercise page. Lists and selected details use real API data.
- Technician workspace: overview, assigned missions, status transitions, and field settings for availability and location.
- Use actual API data for authenticated views. Label examples and previews, and never present invented counts or statuses as live facts.
- The interactive map is a guided user exercise; the page shows real site coordinates and clearly labels the unbuilt visualization.
- On phones, the list and details stack into one column, with navigation scrolling horizontally.

Source implementation: `src/App.jsx`, `src/styles.css`, `src/Workspace.jsx`, and `src/workspace.css`. See `LEARNING_TASKS.md` for the next coding exercises.
