import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes.js";
import sectorRoutes from "./routes/sectorRoutes.js";
import siteRoutes from "./routes/siteRoutes.js";
import breakdownRoutes from "./routes/breakdownRoutes.js";
import technicianRoutes from "./routes/technicianRoutes.js";
import missionRoutes from "./routes/missionRoutes.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL ?? "http://localhost:5173" }));
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/sites", siteRoutes);
app.use("/api/sectors", sectorRoutes);
app.use("/api/breakdowns", breakdownRoutes);
app.use("/api/technicians", technicianRoutes);
app.use("/api/missions", missionRoutes);
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "GeoAssist API" });
});

export default app;
