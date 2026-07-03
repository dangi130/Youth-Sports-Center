import express from "express";
import Player from "../models/Player.js";

const router = express.Router();

// Register Player
router.post("/register", async (req, res) => {
  try {
    const player = new Player(req.body);
    await player.save();
    res.status(201).json({
      message: "Player Registered Successfully",
      player
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
