import express from "express";
import {
  retryPayment,
  verifyRazorpayPayment,
} from "../controllers/paymentController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/verify/razorpay", protect, authorize("CollegeAdmin"), verifyRazorpayPayment);
router.post("/retry/:registrationId", protect, authorize("CollegeAdmin"), retryPayment);

export default router;
