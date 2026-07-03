import Razorpay from "razorpay";
import Stripe from "stripe";

export const paymentProvider = (process.env.PAYMENT_PROVIDER || "razorpay").toLowerCase();

export const stripeClient =
  process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

export const razorpayClient =
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      })
    : null;

export const isPaymentProviderConfigured = (provider) => {
  if (provider === "stripe") {
    return Boolean(stripeClient);
  }

  if (provider === "razorpay") {
    return Boolean(razorpayClient);
  }

  return false;
};

export const resolvePaymentProvider = (requestedProvider) => {
  const preferredProvider = (requestedProvider || paymentProvider || "razorpay").toLowerCase();

  if (isPaymentProviderConfigured(preferredProvider)) {
    return preferredProvider;
  }

  if (isPaymentProviderConfigured("razorpay")) {
    return "razorpay";
  }

  if (isPaymentProviderConfigured("stripe")) {
    return "stripe";
  }

  return preferredProvider;
};


