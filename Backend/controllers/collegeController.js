import Match from "../models/Match.js";
import Notice from "../models/Notice.js";
import Registration from "../models/Registration.js";
import { isPaymentProviderConfigured, resolvePaymentProvider } from "../config/paymentGateway.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getRequiredPlayers } from "../utils/teamRequirements.js";
import { createCheckoutForRegistration } from "./paymentController.js";

const premiumFee = Number(process.env.PREMIUM_ENTRY_FEE || 2500);

export const submitTeamRegistration = asyncHandler(async (req, res) => {
  const { sportCategory, isPremium, teamList, paymentProvider } = req.body;
  const isPremiumRegistration = Boolean(isPremium);
  const resolvedPaymentProvider = isPremiumRegistration ? resolvePaymentProvider(paymentProvider) : "free";
  const requiredPlayers = getRequiredPlayers(sportCategory);

  if (!requiredPlayers) {
    res.status(400);
    throw new Error("Please select a valid tournament game.");
  }

  if (!Array.isArray(teamList) || teamList.length !== requiredPlayers) {
    res.status(400);
    throw new Error(`${sportCategory} team requires exactly ${requiredPlayers} players.`);
  }

  const hasIncompletePlayer = teamList.some(
    (player) =>
      !player?.name?.trim() ||
      !player?.age ||
      !player?.position?.trim() ||
      !player?.jerseyNumber
  );

  if (hasIncompletePlayer) {
    res.status(400);
    throw new Error(`Please fill all ${requiredPlayers} ${sportCategory} player details.`);
  }

  if (isPremiumRegistration && !isPaymentProviderConfigured(resolvedPaymentProvider)) {
    res.status(400);
    throw new Error("Online payment is not configured. Add Razorpay or Stripe keys, or register as a standard tournament.");
  }

  const registration = await Registration.create({
    collegeId: req.user._id,
    sportCategory,
    isPremium: isPremiumRegistration,
    teamList,
    paymentStatus: isPremiumRegistration ? "Pending" : "Completed",
    transactionId: isPremiumRegistration ? undefined : `FREE-${Date.now()}`,
    paymentProvider: resolvedPaymentProvider,
    amount: isPremiumRegistration ? premiumFee : 0,
  });

  if (!isPremiumRegistration) {
    res.status(201).json({
      message: "Team registered successfully for the standard tournament.",
      registration,
    });
    return;
  }

  const checkout = await createCheckoutForRegistration({
    registration,
    user: req.user,
    provider: resolvedPaymentProvider,
  });

  res.status(201).json({
    message: "Premium tournament detected. Proceed to payment gateway.",
    registration,
    checkout,
  });
});

export const getCollegeDashboard = asyncHandler(async (req, res) => {
  const [notices, matches, registrations] = await Promise.all([
    Notice.find().sort({ date: -1 }).limit(10),
    Match.find({
      $or: [{ "teamA.collegeId": req.user._id }, { "teamB.collegeId": req.user._id }],
    }).sort({ date: 1 }),
    Registration.find({ collegeId: req.user._id }).sort({ createdAt: -1 }),
  ]);

  res.json({
    notices,
    matches,
    registrations,
  });
});
