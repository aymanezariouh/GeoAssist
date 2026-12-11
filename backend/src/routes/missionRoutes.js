import express from "express";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";

import {
  assignMission,
  acceptMission,
  rejectMission,
  startMission,
  completeMission,
  getAllMissions,
  getMissionById,
} from "../controllers/missionController.js";

const router = express.Router();

router.use(authenticate);

router.post("/", authorize("client"), assignMission);
router.post("/claim", authorize("technician"), assignMission);

router.get("/", authorize("client", "technician"), getAllMissions);

router.get("/:id", authorize("client", "technician"), getMissionById);

router.patch("/:id/accept", authorize("technician"), acceptMission);

router.patch("/:id/reject", authorize("technician"), rejectMission);

router.patch("/:id/start", authorize("technician"), startMission);

router.patch("/:id/complete", authorize("technician"), completeMission);

export default router;
