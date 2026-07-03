import Media from "../models/Media.js";
import asyncHandler from "../utils/asyncHandler.js";
import fs from "fs/promises";
import path from "path";

export const uploadEventMedia = asyncHandler(async (req, res) => {
  const media = await Media.create({
    title: req.body.title,
    content: req.body.content,
    imageUrl: req.file ? `/uploads/${req.file.filename}` : req.body.imageUrl,
    result: {
      sportCategory: req.body.sportCategory,
      winner: req.body.winner,
      runnerUp: req.body.runnerUp,
    },
  });

  res.status(201).json({
    message: "Winner board updated successfully.",
    media,
  });
});

export const getMediaFeed = asyncHandler(async (req, res) => {
  const media = await Media.find().sort({ createdAt: -1 });
  res.json(media);
});

export const deleteEventMedia = asyncHandler(async (req, res) => {
  const media = await Media.findById(req.params.mediaId);

  if (!media) {
    res.status(404);
    throw new Error("Gallery photo not found.");
  }

  const localUploadPath = media.imageUrl?.startsWith("/uploads/")
    ? path.resolve("uploads", path.basename(media.imageUrl))
    : null;

  await media.deleteOne();

  if (localUploadPath) {
    await fs.unlink(localUploadPath).catch((error) => {
      if (error.code !== "ENOENT") {
        console.warn(`Unable to delete uploaded media file: ${error.message}`);
      }
    });
  }

  res.json({ message: "Gallery photo removed successfully." });
});
