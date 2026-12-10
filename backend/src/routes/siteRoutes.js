import express from "express";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
import {
  createSite,
  getAllSites,
  getSiteById,
  updateSite,
  deleteSite,
} from "../controllers/siteController.js";

const router = express.Router();

router.use(authenticate, authorize("client"));

router.post("/", createSite);
router.get("/", getAllSites);
router.get("/:id", getSiteById);
router.patch("/:id", updateSite);
router.delete("/:id", deleteSite);

export default router;
