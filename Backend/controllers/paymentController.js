import crypto from "crypto";
import Registration from "../models/Registration.js";
import User from "../models/User.js";
import { paymentProvider, razorpayClient, resolvePaymentProvider, stripeClient } from "../config/paymentGateway.js";
import { sendRegistrationConfirmationEmail } from "../utils/emailer.js";
import asyncHandler from "../utils/asyncHandler.js";

const frontendUrl = process.env.CLIENT_URL || "http://localhost:5173";
const premiumFee = Number(process.env.PREMIUM_ENTRY_FEE || 2500);

const markRegistrationSuccess = async ({ registrationId, transactionId, provider }) => {
  const registration = await Registration.findById(registrationId);

  if (!registration) {
    throw new Error("Registration not found during payment confirmation.");
  }

  registration.paymentStatus = "Completed";
  registration.transactionId = transactionId;
  registration.paymentProvider = provider;
  registration.confirmationEmailSentAt = registration.confirmationEmailSentAt || new Date();
  await registration.save();

  const user = await User.findById(registration.collegeId);

  if (user) {
    await sendRegistrationConfirmationEmail({ user, registration });
  }

  return registration;
};

const markRegistrationFailure = async ({ registrationId, provider, transactionId }) => {
  const registration = await Registration.findById(registrationId);

  if (!registration) {
    throw new Error("Registration not found during payment failure handling.");
  }

  registration.paymentStatus = "Failed";
  registration.paymentProvider = provider;
  registration.transactionId = transactionId || registration.transactionId;
  await registration.save();
  return registration;
};

export const createCheckoutForRegistration = async ({ registration, user, provider }) => {
  const resolvedProvider = resolvePaymentProvider(provider);

  if (resolvedProvider === "stripe") {
    if (!stripeClient) {
      throw new Error("Online payment is not configured. Add Stripe or Razorpay keys, or register as a standard tournament.");
    }

    const session = await stripeClient.checkout.sessions.create({
      mode: "payment",
      success_url: `${frontendUrl}/college-dashboard?payment=success`,
      cancel_url: `${frontendUrl}/college-dashboard?payment=cancelled`,
      customer_email: user.email,
      metadata: {
        registrationId: registration._id.toString(),
      },
      payment_intent_data: {
        metadata: {
          registrationId: registration._id.toString(),
        },
      },
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: `${registration.sportCategory} Premium Tournament Entry`,
            },
            unit_amount: (registration.amount || premiumFee) * 100,
          },
          quantity: 1,
        },
      ],
    });

    registration.gatewayOrderId = session.id;
    await registration.save();

    return {
      provider: "stripe",
      sessionId: session.id,
      url: session.url,
    };
  }

  if (resolvedProvider === "razorpay") {
    if (!razorpayClient) {
      throw new Error("Online payment is not configured. Add Razorpay or Stripe keys, or register as a standard tournament.");
    }

    const order = await razorpayClient.orders.create({
      amount: (registration.amount || premiumFee) * 100,
      currency: "INR",
      receipt: registration._id.toString(),
      notes: {
        registrationId: registration._id.toString(),
        collegeId: user._id.toString(),
      },
    });

    registration.gatewayOrderId = order.id;
    await registration.save();

    return {
      provider: "razorpay",
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    };
  }

  throw new Error("Unsupported payment provider.");
};

export const retryPayment = asyncHandler(async (req, res) => {
  const registration = await Registration.findOne({
    _id: req.params.registrationId,
    collegeId: req.user._id,
  });

  if (!registration) {
    res.status(404);
    throw new Error("Registration not found.");
  }

  if (!registration.isPremium) {
    res.status(400);
    throw new Error("Retry is only applicable for premium registrations.");
  }

  const checkout = await createCheckoutForRegistration({
    registration,
    user: req.user,
    provider: req.body.paymentProvider || registration.paymentProvider,
  });

  res.json({
    message: "Payment retry created.",
    checkout,
  });
});

export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, registrationId } = req.body;

  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    await markRegistrationFailure({
      registrationId,
      provider: "razorpay",
      transactionId: razorpay_payment_id,
    });
    res.status(400);
    throw new Error("Razorpay signature verification failed.");
  }

  const registration = await markRegistrationSuccess({
    registrationId,
    transactionId: razorpay_payment_id,
    provider: "razorpay",
  });

  res.json({
    message: "Payment verified successfully.",
    registration,
  });
});

export const paymentWebhook = asyncHandler(async (req, res) => {
  const signature =
    req.headers["stripe-signature"] || req.headers["x-razorpay-signature"] || "";
  const providerHint = req.query.provider || paymentProvider;

  if (signature && req.headers["stripe-signature"] && stripeClient) {
    const event = stripeClient.webhooks.constructEvent(
      req.body,
      req.headers["stripe-signature"],
      process.env.STRIPE_WEBHOOK_SECRET
    );

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      await markRegistrationSuccess({
        registrationId: session.metadata.registrationId,
        transactionId: session.payment_intent,
        provider: "stripe",
      });
    }

    if (event.type === "payment_intent.payment_failed") {
      const paymentIntent = event.data.object;
      const registrationId = paymentIntent.metadata?.registrationId;

      if (registrationId) {
        await markRegistrationFailure({
          registrationId,
          provider: "stripe",
          transactionId: paymentIntent.id,
        });
      }
    }

    res.json({ received: true });
    return;
  }

  if (providerHint === "razorpay") {
    const rawBody = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : JSON.stringify(req.body);
    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(rawBody)
      .digest("hex");

    if (expected !== signature) {
      res.status(400);
      throw new Error("Invalid Razorpay webhook signature.");
    }

    const event = JSON.parse(rawBody);
    const registrationId = event.payload?.payment?.entity?.notes?.registrationId;
    const paymentId = event.payload?.payment?.entity?.id;

    if (event.event === "payment.captured" && registrationId) {
      await markRegistrationSuccess({
        registrationId,
        transactionId: paymentId,
        provider: "razorpay",
      });
    }

    if (event.event === "payment.failed" && registrationId) {
      await markRegistrationFailure({
        registrationId,
        provider: "razorpay",
        transactionId: paymentId,
      });
    }

    res.json({ received: true });
    return;
  }

  res.status(400);
  throw new Error("Unsupported or misconfigured webhook provider.");
});
