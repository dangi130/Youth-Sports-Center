import express from "express";
import Winner from "../models/Winner.js";

const router = express.Router();

// Create winner record
router.post("/create", async (req, res) => {
  try {
    const winner = new Winner(req.body);
    await winner.save();
    res.status(201).json({
      message: "Winner saved successfully",
      winner
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all winner records
router.get("/list", async (req, res) => {
  try {
    const winners = await Winner.find().sort({ date: -1, createdAt: -1 });
    res.json(winners);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
