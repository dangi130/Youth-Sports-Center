import mongoose from "mongoose";

const playerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number },
    position: { type: String, trim: true },
    jerseyNumber: { type: Number },
  },
  { _id: false }
);

const performanceSchema = new mongoose.Schema(
  {
    matchesPlayed: { type: Number, default: 0 },
    wins: { type: Number, default: 0 },
    losses: { type: Number, default: 0 },
    draws: { type: Number, default: 0 },
    points: { type: Number, default: 0 },
    scoresFor: { type: Number, default: 0 },
    scoresAgainst: { type: Number, default: 0 },
  },
  { _id: false }
);

const registrationSchema = new mongoose.Schema(
  {
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    sportCategory: {
      type: String,
      required: true,
      trim: true,
    },
    isPremium: {
      type: Boolean,
      default: false,
    },
    teamList: {
      type: [playerSchema],
      default: [],
      validate: {
        validator: (value) => value.length > 0,
        message: "At least one player is required.",
      },
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Completed", "Failed"],
      default: "Pending",
    },
    transactionId: {
      type: String,
      trim: true,
    },
    paymentProvider: {
      type: String,
      enum: ["stripe", "razorpay", "free"],
      default: "free",
    },
    gatewayOrderId: {
      type: String,
      trim: true,
    },
    amount: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: "INR",
    },
    confirmationEmailSentAt: {
      type: Date,
    },
    performance: {
      type: performanceSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

const Registration = mongoose.model("Registration", registrationSchema);

export default Registration;
