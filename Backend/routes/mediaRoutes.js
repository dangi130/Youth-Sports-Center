import express from "express";
import { deleteEventMedia, getMediaFeed, uploadEventMedia } from "../controllers/mediaController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getMediaFeed);
router.post("/", protect, authorize("MainAdmin"), upload.single("image"), uploadEventMedia);
router.delete("/:mediaId", protect, authorize("MainAdmin"), deleteEventMedia);

export default router;
