import express from "express";
import {
  createNotice,
  createManualMatchResult,
  generateSchedules,
  getMainAdminDashboard,
  getPendingColleges,
  recordMatchResult,
  updateCollegeApproval,
} from "../controllers/adminController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("MainAdmin"));

router.get("/dashboard", getMainAdminDashboard);
router.get("/colleges/pending", getPendingColleges);
router.patch("/colleges/:collegeId/approval", updateCollegeApproval);
router.post("/schedules/generate", generateSchedules);
router.post("/matches/result", createManualMatchResult);
router.patch("/matches/:matchId/result", recordMatchResult);
router.post("/notices", createNotice);

export default router;
