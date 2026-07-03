import Match from "../models/Match.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getAllMatches = asyncHandler(async (req, res) => {
  const filter = req.query.sportCategory ? { sportCategory: req.query.sportCategory } : {};
  const matches = await Match.find(filter).sort({ date: 1 });
  res.json(matches);
});
