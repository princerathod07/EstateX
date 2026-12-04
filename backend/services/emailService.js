const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendVerificationEmail = async ({ to, name, verificationUrl }) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject: "Verify your EstateX account",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto;">
        <h2>Welcome to EstateX, ${name}</h2>
        <p>Please verify your email address to activate your account.</p>
        <p style="margin: 24px 0;">
          <a href="${verificationUrl}"
             style="background:#111827;color:#ffffff;padding:12px 20px;text-decoration:none;border-radius:6px;display:inline-block;">
            Verify Email Address
          </a>
        </p>
        <p style="color:#6b7280;font-size:13px;">
          This verification link expires in 24 hours. If you did not create an EstateX account, you can ignore this email.
        </p>
      </div>
    `,
  });
};

const sendLoginOtpEmail = async ({ to, name, otp }) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject: "Your EstateX login verification code",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto;">
        <h2>Hello ${name},</h2>
        <p>Use the 6-digit code below to complete your sign-in to EstateX:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; margin: 20px 0; color: #111827;">
          ${otp}
        </div>
        <p style="color:#6b7280;font-size:13px;">
          This code expires in 5 minutes. Never share this code with anyone.
        </p>
      </div>
    `,
  });
};

module.exports = {
  sendVerificationEmail,
  sendLoginOtpEmail,
};