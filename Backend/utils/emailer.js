import { sendMail } from "../config/mailer.js";

export const sendRegistrationConfirmationEmail = async ({ user, registration }) => {
  return sendMail({
    to: user.email,
    subject: "Tournament Registration Confirmed",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>Registration Confirmed</h2>
        <p>Hello ${user.name},</p>
        <p>Your team registration for <strong>${registration.sportCategory}</strong> has been confirmed.</p>
        <p>College: ${user.collegeName || "N/A"}</p>
        <p>Transaction ID: ${registration.transactionId || "Free registration"}</p>
        <p>Payment Status: ${registration.paymentStatus}</p>
      </div>
    `,
    text: `Registration confirmed for ${registration.sportCategory}. Transaction ID: ${
      registration.transactionId || "Free registration"
    }`,
  });
};
