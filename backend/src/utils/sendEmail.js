const nodemailer = require("nodemailer");

const sendVerificationEmail = async (email, verifyUrl) => {
  const smtpPass = process.env.SMTP_PASSWORD || process.env.SMTP_PASS;
  const mailFrom = process.env.EMAIL_FROM || process.env.MAIL_FROM;
  const requiredEnv = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER"];
  const missing = requiredEnv.filter((key) => !process.env[key]);

  if (!smtpPass) {
    missing.push("SMTP_PASSWORD");
  }
  if (!mailFrom) {
    missing.push("EMAIL_FROM");
  }

  if (missing.length > 0) {
    throw new Error(`Missing mail config in .env: ${missing.join(", ")}`);
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: smtpPass
    }
  });

  await transporter.sendMail({
    from: mailFrom,
    to: email,
    subject: "Verify your email",
    html: `
      <div style="font-family:Arial,sans-serif;line-height:1.5">
        <h2>Welcome to MediBook</h2>
        <p>Click the button below to verify your email:</p>
        <p>
          <a href="${verifyUrl}" style="background:#0f4c81;color:#fff;padding:10px 14px;border-radius:6px;text-decoration:none;">
            Verify Email
          </a>
        </p>
        <p>If the button does not work, open this link:</p>
        <p><a href="${verifyUrl}">${verifyUrl}</a></p>
      </div>
    `
  });
};

module.exports = { sendVerificationEmail };
