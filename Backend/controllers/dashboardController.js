import Media from "../models/Media.js";
import Match from "../models/Match.js";
import Notice from "../models/Notice.js";
import Registration from "../models/Registration.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getGlobalDashboard = asyncHandler(async (req, res) => {
  const [notices, upcomingMatches, winnerBoard, leaderboard] = await Promise.all([
    Notice.find().sort({ date: -1 }).limit(6),
    Match.find().sort({ date: 1 }).limit(8),
    Media.find().sort({ createdAt: -1 }).limit(6),
    Registration.find({ paymentStatus: "Completed" })
      .populate("collegeId", "collegeName")
      .sort({ "performance.points": -1, "performance.wins": -1 })
      .limit(10),
  ]);

  res.json({
    notices,
    upcomingMatches,
    winnerBoard,
    leaderboard,
  });
});
