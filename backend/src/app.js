import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes.js";
import sectorRoutes from "./routes/sectorRoutes.js";
import siteRoutes from "./routes/siteRoutes.js";
import breakdownRoutes from "./routes/breakdownRoutes.js";
import technicianRoutes from "./routes/technicianRoutes.js";
import missionRoutes from "./routes/missionRoutes.js";
import statisticsRoutes from "./routes/statisticsRoutes.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL ?? "http://localhost:5173" }));
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/sites", siteRoutes);
app.use("/api/sectors", sectorRoutes);
app.use("/api/breakdowns", breakdownRoutes);
app.use("/api/technicians", technicianRoutes);
app.use("/api/missions", missionRoutes);
app.use("/api/statistics", statisticsRoutes);
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "GeoAssist API" });
});
app.use("/api", (req, res) => res.status(404).json({ error: "API route not found" }));
app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body" });
  console.error("API error:", error.message);
  return res.status(500).json({ error: "Internal server error" });
});

export default app;
