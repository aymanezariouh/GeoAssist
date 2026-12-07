# GeoAssist

GeoAssist helps clients report site issues and lets technicians find and manage nearby interventions.

## Project structure

- `frontend/` — React user interface, built with Vite.
- `backend/` — Express API and Mongoose models.
- `diagramme-*` — project UML diagrams created from the brief.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- MongoDB connection string (needed when database features are added)

## Setup

From the project root, run `npm install`. The root package uses npm workspaces to install both applications.

Start the frontend with `npm run dev:frontend` from the project root.
Start the backend with `npm run dev:backend` from the project root.

The frontend uses Vite's development server. The backend health endpoint will be available at `http://localhost:5000/api/health`.
