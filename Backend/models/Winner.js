import mongoose from "mongoose";

const winnerSchema = new mongoose.Schema(
  {
    sport: {
      type: String,
      required: true
    },
    winner: {
      type: String,
      required: true
    },
    runnerUp: {
      type: String,
      required: true
    },
    score: {
      type: String,
      required: true
    },
    date: {
      type: String,
      required: true
    }
  },
  { timestamps: true }
);

export default mongoose.model("Winner", winnerSchema);
