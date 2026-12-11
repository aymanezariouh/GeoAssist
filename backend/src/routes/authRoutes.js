import express from "express";
import { login, getCurrentUser } from "../controllers/authController.js";
import { authenticate, authorize } from "../middlewares/authMiddleware.js";
const router = express.Router();

router.post("/login", login);
router.get("/me", authenticate, getCurrentUser);
// router.get("/test/client", authenticate, authorize("client"), (req, res) => {
//   return res.status(200).json({
//     message: "Client access granted",
//   });
// });
// router.get(
//   "/test/technician",
//   authenticate,
//   authorize("technician"),
//   (req, res) => {
//     return res.status(200).json({
//       message: "Technician access granted",
//     });
//   },
// );
export default router;
