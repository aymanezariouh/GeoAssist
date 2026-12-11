import express from "express";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
import { sectorStatistics } from "../controllers/statisticsController.js";

const router = express.Router();
router.get("/sectors", authenticate, authorize("client"), sectorStatistics);
export default router;
