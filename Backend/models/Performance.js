import mongoose from "mongoose";

const performanceSchema = new mongoose.Schema({
  playerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Player",
    required: true
  },
  matchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Match",
    required: true
  },
  score: {
    type: Number,
    required: true
  }
});

export default mongoose.model("Performance", performanceSchema);
