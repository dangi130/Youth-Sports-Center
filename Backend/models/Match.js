import mongoose from "mongoose";

const teamSnapshotSchema = new mongoose.Schema(
  {
    registrationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Registration",
    },
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    collegeName: {
      type: String,
      required: true,
    },
    players: {
      type: [
        {
          name: String,
          age: Number,
          position: String,
          jerseyNumber: Number,
        },
      ],
      default: [],
    },
    score: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const matchSchema = new mongoose.Schema(
  {
    sportCategory: {
      type: String,
      required: true,
      trim: true,
    },
    teamA: {
      type: teamSnapshotSchema,
      required: true,
    },
    teamB: {
      type: teamSnapshotSchema,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    time: {
      type: String,
      required: true,
    },
    venue: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["Scheduled", "Completed", "Cancelled"],
      default: "Scheduled",
    },
    winner: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

const Match = mongoose.model("Match", matchSchema);

export default Match;
