import express from "express";
import Performance from "../models/Performance.js";

const router = express.Router();

// Add performance
router.post("/add", async (req, res) => {
  try {
    const performance = new Performance(req.body);
    await performance.save();
    res.status(201).json({
      message: "Performance Added Successfully",
      performance
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get performance by player
router.get("/player/:id", async (req, res) => {
  try {
    const data = await Performance.find({ playerId: req.params.id });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
