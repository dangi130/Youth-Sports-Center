import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import generateToken from "../utils/generateToken.js";

const buildAuthResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  collegeName: user.collegeName,
  approvalStatus: user.approvalStatus,
  token: generateToken({ id: user._id, role: user.role }),
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = "CollegeAdmin", collegeName, adminInviteCode } = req.body;
  const cleanedName = name?.trim();
  const cleanedEmail = email?.trim().toLowerCase();
  const cleanedCollegeName = collegeName?.trim();
  const isMainAdmin = role === "MainAdmin";

  if (!cleanedName || !cleanedEmail || !password) {
    res.status(400);
    throw new Error("Name, email, and password are required.");
  }

  if (!isMainAdmin && !cleanedCollegeName) {
    res.status(400);
    throw new Error("College name is required for college registration.");
  }

  if (password.length < 6) {
    res.status(400);
    throw new Error("Password must be at least 6 characters.");
  }

  const existingUser = await User.findOne({ email: cleanedEmail });

  if (existingUser) {
    res.status(400);
    throw new Error("A user with this email already exists.");
  }

  if (isMainAdmin && adminInviteCode !== process.env.MAIN_ADMIN_INVITE_CODE) {
    res.status(403);
    throw new Error("Invalid main admin invite code.");
  }

  const user = await User.create({
    name: cleanedName,
    email: cleanedEmail,
    password,
    role,
    collegeName: isMainAdmin ? undefined : cleanedCollegeName,
    approvalStatus: isMainAdmin ? "Approved" : "Pending",
  });

  res.status(201).json({
    message: isMainAdmin
      ? "Main admin account created successfully."
      : "Registration submitted successfully. Wait for main admin approval.",
    user: buildAuthResponse(user),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password. Please retry.");
  }

  if (user.role === "CollegeAdmin" && user.approvalStatus !== "Approved") {
    res.status(403);
    throw new Error(`Your account is ${user.approvalStatus}. Please wait for main admin review.`);
  }

  res.json({
    message: "Login successful.",
    user: buildAuthResponse(user),
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json(req.user);
});
