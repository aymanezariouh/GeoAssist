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

Start the MongoDB container with `docker compose up -d mongodb` from the project root. Docker Compose downloads the `mongo:8` image if needed, creates the container and persistent data volume, and starts it in the background. Check its state with `docker compose ps`.

Start the frontend with `npm run dev:frontend` from the project root.
Start the backend with `npm run dev:backend` from the project root.

The frontend uses Vite's development server. The backend health endpoint will be available at `http://localhost:5000/api/health`.

The backend runs directly on the computer during local development, so its MongoDB URL uses `localhost:27017`. The Docker service name `mongodb` is for communication between containers on the Compose network.
