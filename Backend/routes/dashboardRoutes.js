import express from "express";
import { getGlobalDashboard } from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/global", getGlobalDashboard);

export default router;
