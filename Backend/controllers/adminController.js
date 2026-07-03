import Match from "../models/Match.js";
import Media from "../models/Media.js";
import Notice from "../models/Notice.js";
import Registration from "../models/Registration.js";
import User from "../models/User.js";
import { buildPerformanceUpdate } from "../utils/performance.js";
import { generateConflictFreeSchedule } from "../utils/scheduler.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getPendingColleges = asyncHandler(async (req, res) => {
  const colleges = await User.find({
    role: "CollegeAdmin",
    approvalStatus: "Pending",
  }).select("-password");

  res.json(colleges);
});

export const updateCollegeApproval = asyncHandler(async (req, res) => {
  const { approvalStatus } = req.body;
  const college = await User.findById(req.params.collegeId);

  if (!college || college.role !== "CollegeAdmin") {
    res.status(404);
    throw new Error("College admin account not found.");
  }

  college.approvalStatus = approvalStatus;
  await college.save();

  res.json({
    message: `College ${approvalStatus.toLowerCase()} successfully.`,
    college,
  });
});

export const generateSchedules = asyncHandler(async (req, res) => {
  const { sportCategory, startDate, venues = [], slotMinutes, dailyStartHour, dailyEndHour, dailyStartTime, dailyEndTime } =
    req.body;

  const teams = await Registration.find({
    sportCategory,
    paymentStatus: "Completed",
  }).populate("collegeId", "collegeName");

  if (teams.length < 2) {
    res.status(400);
    throw new Error("At least two fully registered teams are needed.");
  }

  await Match.deleteMany({ sportCategory, status: "Scheduled" });

  const schedule = generateConflictFreeSchedule({
    teams,
    sportCategory,
    startDate: startDate || new Date(),
    venues,
    slotMinutes,
    dailyStartHour,
    dailyEndHour,
    dailyStartTime,
    dailyEndTime,
  });

  const matches = await Match.insertMany(schedule);

  res.json({
    message: "Conflict-free schedule generated and published.",
    matches,
  });
});

export const recordMatchResult = asyncHandler(async (req, res) => {
  const { sportCategory, teamAName, teamBName, teamAScore, teamBScore, resultMode = "auto", customWinner } = req.body;
  const match = await Match.findById(req.params.matchId);

  if (!match) {
    res.status(404);
    throw new Error("Match not found.");
  }

  const normalizedTeamAScore = Number(teamAScore);
  const normalizedTeamBScore = Number(teamBScore);

  if (!Number.isFinite(normalizedTeamAScore) || !Number.isFinite(normalizedTeamBScore)) {
    res.status(400);
    throw new Error("Both team scores are required.");
  }

  const normalizedTeamAName = typeof teamAName === "string" ? teamAName.trim() : "";
  const normalizedTeamBName = typeof teamBName === "string" ? teamBName.trim() : "";
  const normalizedSportCategory = typeof sportCategory === "string" ? sportCategory.trim() : "";

  if (normalizedSportCategory) {
    match.sportCategory = normalizedSportCategory;
  }

  if (normalizedTeamAName) {
    match.teamA.collegeName = normalizedTeamAName;
  }

  if (normalizedTeamBName) {
    match.teamB.collegeName = normalizedTeamBName;
  }

  const winnerOptions = {
    teamA: match.teamA.collegeName,
    teamB: match.teamB.collegeName,
    draw: "Draw",
  };

  if (resultMode === "custom" && !winnerOptions[customWinner]) {
    res.status(400);
    throw new Error("Choose a valid custom result.");
  }

  const winnerKey =
    resultMode === "custom"
      ? customWinner
      : normalizedTeamAScore === normalizedTeamBScore
        ? "draw"
        : normalizedTeamAScore > normalizedTeamBScore
          ? "teamA"
          : "teamB";

  match.teamA.score = normalizedTeamAScore;
  match.teamB.score = normalizedTeamBScore;
  match.status = "Completed";
  match.winner = winnerOptions[winnerKey];

  await match.save();

  const [registrationA, registrationB] = await Promise.all([
    Registration.findById(match.teamA.registrationId),
    Registration.findById(match.teamB.registrationId),
  ]);

  if (registrationA && registrationB) {
    registrationA.performance = buildPerformanceUpdate({
      currentStats: registrationA.performance,
      scored: normalizedTeamAScore,
      conceded: normalizedTeamBScore,
      outcome: winnerKey === "draw" ? "draw" : winnerKey === "teamA" ? "win" : "loss",
    });
    registrationB.performance = buildPerformanceUpdate({
      currentStats: registrationB.performance,
      scored: normalizedTeamBScore,
      conceded: normalizedTeamAScore,
      outcome: winnerKey === "draw" ? "draw" : winnerKey === "teamB" ? "win" : "loss",
    });
    await Promise.all([registrationA.save(), registrationB.save()]);
  }

  res.json({
    message: "Match result recorded and performance data updated.",
    match,
  });
});

export const createManualMatchResult = asyncHandler(async (req, res) => {
  const { sportCategory, teamAName, teamBName, teamAScore, teamBScore, resultMode = "auto", customWinner } = req.body;
  const normalizedSportCategory = typeof sportCategory === "string" ? sportCategory.trim() : "";
  const normalizedTeamAName = typeof teamAName === "string" ? teamAName.trim() : "";
  const normalizedTeamBName = typeof teamBName === "string" ? teamBName.trim() : "";
  const normalizedTeamAScore = Number(teamAScore);
  const normalizedTeamBScore = Number(teamBScore);

  if (!normalizedSportCategory || !normalizedTeamAName || !normalizedTeamBName) {
    res.status(400);
    throw new Error("Game and both team names are required.");
  }

  if (!Number.isFinite(normalizedTeamAScore) || !Number.isFinite(normalizedTeamBScore)) {
    res.status(400);
    throw new Error("Both team scores are required.");
  }

  const winnerOptions = {
    teamA: normalizedTeamAName,
    teamB: normalizedTeamBName,
    draw: "Draw",
  };

  if (resultMode === "custom" && !winnerOptions[customWinner]) {
    res.status(400);
    throw new Error("Choose a valid custom result.");
  }

  const winnerKey =
    resultMode === "custom"
      ? customWinner
      : normalizedTeamAScore === normalizedTeamBScore
        ? "draw"
        : normalizedTeamAScore > normalizedTeamBScore
          ? "teamA"
          : "teamB";

  const match = await Match.create({
    sportCategory: normalizedSportCategory,
    teamA: {
      collegeName: normalizedTeamAName,
      score: normalizedTeamAScore,
      players: [],
    },
    teamB: {
      collegeName: normalizedTeamBName,
      score: normalizedTeamBScore,
      players: [],
    },
    date: new Date(),
    time: "Manual Result",
    venue: "Manual Entry",
    status: "Completed",
    winner: winnerOptions[winnerKey],
  });

  res.status(201).json({
    message: "Manual match result saved successfully.",
    match,
  });
});

export const createNotice = asyncHandler(async (req, res) => {
  const notice = await Notice.create(req.body);
  res.status(201).json({
    message: "Notice posted successfully.",
    notice,
  });
});

export const getMainAdminDashboard = asyncHandler(async (req, res) => {
  const [
    pendingColleges,
    notices,
    registrations,
    recentMatches,
    completedResults,
    recentMedia,
    leaderboard,
    totalRegistrations,
    totalMatches,
    publishedNotices,
    galleryEntries,
  ] =
    await Promise.all([
      User.countDocuments({ role: "CollegeAdmin", approvalStatus: "Pending" }),
      Notice.find().sort({ date: -1 }).limit(5),
      Registration.find().sort({ createdAt: -1 }).limit(10).populate("collegeId", "collegeName"),
      Match.find().sort({ date: -1 }).limit(10),
      Match.find({ status: "Completed" }).sort({ updatedAt: -1 }).limit(10),
      Media.find().sort({ createdAt: -1 }).limit(6),
      Registration.find({ paymentStatus: "Completed" })
        .populate("collegeId", "collegeName")
        .sort({ "performance.points": -1, "performance.wins": -1, "performance.scoresFor": -1 })
        .limit(10),
      Registration.countDocuments(),
      Match.countDocuments(),
      Notice.countDocuments(),
      Media.countDocuments(),
    ]);

  const analytics = await Registration.aggregate([
    {
      $group: {
        _id: "$sportCategory",
        totalTeams: { $sum: 1 },
        premiumTeams: {
          $sum: { $cond: ["$isPremium", 1, 0] },
        },
      },
    },
    { $sort: { totalTeams: -1 } },
  ]);

  res.json({
    metrics: {
      pendingColleges,
      totalRegistrations,
      totalMatches,
      publishedNotices,
      galleryEntries,
    },
    analytics,
    notices,
    registrations,
    recentMatches,
    completedResults,
    recentMedia,
    leaderboard,
  });
});
