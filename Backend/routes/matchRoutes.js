import express from "express";
import { getAllMatches } from "../controllers/matchController.js";

const router = express.Router();

router.get("/", getAllMatches);

export default router;
