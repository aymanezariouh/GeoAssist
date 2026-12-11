import express from "express";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
import {
  updateLocation,
  updateAvailability,
  getNearbyBreakdowns,
} from "../controllers/technicianController.js";

const router = express.Router();

router.use(authenticate, authorize("technician"));

router.patch("/location", updateLocation);
router.patch("/availability", updateAvailability);
router.get("/nearby-breakdowns", getNearbyBreakdowns);

export default router;
