import nodemailer from "nodemailer";

let transporter;

export const getMailer = async () => {
  if (transporter) {
    return transporter;
  }

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE) === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    transporter = nodemailer.createTransport({
      jsonTransport: true,
    });
  }

  return transporter;
};

export const sendMail = async ({ to, subject, html, text }) => {
  const mailer = await getMailer();

  return mailer.sendMail({
    from: process.env.MAIL_FROM || "no-reply@sports.local",
    to,
    subject,
    html,
    text,
  });
};
