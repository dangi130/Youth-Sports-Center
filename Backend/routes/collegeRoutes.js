import express from "express";
import { getCollegeDashboard, submitTeamRegistration } from "../controllers/collegeController.js";
import {
  authorize,
  ensureApprovedCollegeAdmin,
  protect,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("CollegeAdmin"), ensureApprovedCollegeAdmin);

router.get("/dashboard", getCollegeDashboard);
router.post("/registrations", submitTeamRegistration);

export default router;
