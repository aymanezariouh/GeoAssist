# GeoAssist

GeoAssist is a React/Vite and Express/Mongoose app for managing sites, breakdowns, and technician missions. MongoDB stores the project data.

## Run locally

You need Node.js 20.19+ (or 22.12+), npm, and MongoDB configured as a replica set. The included `compose.yaml` provides a single-node replica set through Docker Desktop.

1. Install dependencies: `npm install`.
2. Start MongoDB: `docker compose up -d mongodb`.
3. On the first start only, open MongoDB:

   ```sh
   docker exec -it geoassist-mongodb mongosh
   ```

   At the `mongosh` prompt, run `rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "localhost:27017" }] })`, then type `exit`. Skip this step if the replica set was already initialized.

4. Copy `backend/.env.example` to `backend/.env` and set a private `JWT_SECRET`. The example MongoDB URI points to the Docker container through port 27018.
5. Import sectors: `npm run seed:sectors --workspace=backend`.
6. To create login accounts, set `SEED_CLIENT_PASSWORD` and `SEED_TECH_PASSWORD` in your terminal, then run `npm run seed:users --workspace=backend`. Optional presentation data: `npm run seed:demo --workspace=backend`.
7. In separate terminals, run `npm run dev:backend` and `npm run dev:frontend`.

Open `http://localhost:5173`. The API health endpoint is `http://localhost:5000/api/health`.

## Project files

| Path | Purpose |
| --- | --- |
| `frontend/src/` | React pages, routing, authentication, maps, and styles |
| `backend/src/` | Express routes, controllers, models, and seed scripts |
| `backend/data/` | Sector GeoJSON source |
| `compose.yaml` | Local MongoDB replica set |
| `diagramme-cas-utilisation.drawio` | Editable use case diagram |
| `diagramme-classes.mmd` | Class diagram for the current data models |

The app uses GeoJSON coordinates in `[longitude, latitude]` order. Leaflet displays points in `[latitude, longitude]` order. MongoDB transactions require a replica set; a standalone MongoDB service is insufficient.

Build the frontend with `npm run build --workspace=frontend`.
