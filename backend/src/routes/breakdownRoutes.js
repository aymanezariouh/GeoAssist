import express from "express";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";

import {
  createBreakdown,
  getAllBreakdowns,
  getBreakdownById,
  cancelBreakdown,
  findNearbyTechnicians,
  addBreakdownNote,
} from "../controllers/breakdownController.js";

const router = express.Router();

router.use(authenticate);
router.post("/:id/notes", authorize("client", "technician"), addBreakdownNote);
router.use(authorize("client"));

router.post("/", createBreakdown);
router.get("/", getAllBreakdowns);
router.get("/:id", getBreakdownById);
router.patch("/:id/cancel", cancelBreakdown);
router.get("/:id/technicians", findNearbyTechnicians);
export default router;
