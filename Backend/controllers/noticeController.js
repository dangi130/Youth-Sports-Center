import Notice from "../models/Notice.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getNotices = asyncHandler(async (req, res) => {
  const notices = await Notice.find().sort({ date: -1 });
  res.json(notices);
});
