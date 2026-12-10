import express from "express";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
import {
  getAllSectors,
  getSectorById,
} from "../controllers/sectorController.js";

const router = express.Router();

router.get("/", getAllSectors);
router.get("/:id", getSectorById);

export default router;
