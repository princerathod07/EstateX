const nodemailer = require("nodemailer");

let smtpTransporter = null;

const getSmtpTransporter = () => {
  if (smtpTransporter) return smtpTransporter;

  smtpTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    pool: true,
    maxConnections: 5,
    maxMessages: 100,
    family: 4,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return smtpTransporter;
};

const parseSender = () => {
  const rawFrom = (process.env.EMAIL_FROM || process.env.SMTP_USER || "")
    .trim()
    .replace(/^['"]|['"]$/g, "")
    .trim();

  const emailMatch = rawFrom.match(
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/
  );
  if (!emailMatch) {
    return {
      name: "EstateX",
      email: "",
      header: "",
    };
  }

  const email = emailMatch[0];
  const rawName = rawFrom
    .slice(0, emailMatch.index)
    .replace(/[<>"']/g, "")
    .trim();
  const name = rawName || "EstateX";

  return {
    name,
    email,
    header: `${name} <${email}>`,
  };
};

const sendViaBrevo = async ({ to, name, subject, html }) => {
  const sender = parseSender();
  if (!sender.email) {
    throw new Error("EMAIL_FROM (or SMTP_USER) is required for Brevo email sending.");
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": process.env.BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender: { name: sender.name, email: sender.email },
      to: [{ email: to, name: name || to }],
      subject,
      htmlContent: html,
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    let detail = `Brevo API error (${response.status})`;
    try {
      const errBody = await response.json();
      if (errBody?.message) detail = `Brevo error: ${errBody.message}`;
    } catch {
      // ignore JSON parse errors on non-JSON error responses
    }
    throw new Error(detail);
  }
};

const sendViaResend = async ({ to, subject, html }) => {
  const sender = parseSender();
  if (!sender.header) {
    throw new Error("EMAIL_FROM is required for Resend email sending.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: sender.header,
      to: [to],
      subject,
      html,
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    let detail = `Resend API error (${response.status})`;
    try {
      const errBody = await response.json();
      if (errBody?.message) detail = `Resend error: ${errBody.message}`;
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(detail);
  }
};

const sendEmail = async ({ to, name, subject, html }) => {
  if (process.env.BREVO_API_KEY) {
    return sendViaBrevo({ to, name, subject, html });
  }

  if (process.env.RESEND_API_KEY) {
    return sendViaResend({ to, subject, html });
  }

  if (process.env.SMTP_HOST) {
    const sender = parseSender();
    await getSmtpTransporter().sendMail({
      from: sender.header || process.env.SMTP_USER,
      to,
      subject,
      html,
    });
    return;
  }

  throw new Error(
    "Email service is not configured. Set BREVO_API_KEY or RESEND_API_KEY in backend/.env."
  );
};

const sendVerificationEmail = async ({ to, name, verificationUrl }) => {
  await sendEmail({
    to,
    name,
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

const sendRegistrationOtpEmail = async ({ to, name, otp }) => {
  await sendEmail({
    to,
    name,
    subject: "Your EstateX registration verification code",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto;">
        <h2>Welcome to EstateX, ${name}</h2>
        <p>Use the 6-digit code below to verify your email and complete your registration:</p>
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

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatCurrencyINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const sendPropertyMatchEmail = async ({ to, name, property, propertyUrl }) => {
  const safeName = escapeHtml(name || "User");
  const safeTitle = escapeHtml(property.title);
  const safeType = escapeHtml(property.propertyType);
  const safeCity = escapeHtml(property.city);
  const safeState = escapeHtml(property.state);
  const safeAddress = escapeHtml(property.address);
  const safeConfig =
    property.propertyConfiguration &&
    property.propertyConfiguration !== "Not Applicable"
      ? escapeHtml(property.propertyConfiguration)
      : null;
  const formattedPrice = formatCurrencyINR(property.price);
  const areaUnitLabel = property.areaUnit === "SQ_M" ? "sq. m." : "sq. ft.";

  await sendEmail({
    to,
    name,
    subject: `New Property Match: ${property.title} in ${property.city}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 580px; margin: 0 auto; color: #202923;">
        <h2 style="color: #1c4938; margin-bottom: 8px;">New Property Matches Your Preferences</h2>
        <p>Hi ${safeName},</p>
        <p>A property on <strong>EstateX</strong> matches your saved preferences:</p>

        <div style="background: #f5f2eb; border: 1px solid #e8e8e1; border-radius: 10px; padding: 18px; margin: 20px 0;">
          <p style="margin: 0 0 6px; font-size: 12px; font-weight: bold; color: #1c4938; letter-spacing: 0.8px;">
            ${safeType}${safeConfig ? ` • ${safeConfig}` : ""}
          </p>
          <h3 style="margin: 0 0 8px; font-size: 20px; color: #202923;">${safeTitle}</h3>
          <p style="margin: 0 0 10px; font-size: 20px; font-weight: bold; color: #1c4938;">
            ${formattedPrice}
          </p>
          <p style="margin: 0 0 6px; font-size: 14px; color: #465249;">
            <strong>Location:</strong> ${safeAddress}, ${safeCity}, ${safeState}
          </p>
          <p style="margin: 0; font-size: 14px; color: #465249;">
            <strong>Area:</strong> ${property.area} ${areaUnitLabel}
          </p>
        </div>

        <p style="margin: 24px 0;">
          <a href="${propertyUrl}"
             style="background: #1c4938; color: #ffffff; padding: 12px 22px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
            View Property Details →
          </a>
        </p>

        <p style="color: #6b7280; font-size: 13px;">
          Or copy and open this link in your browser:<br />
          <a href="${propertyUrl}" style="color: #1c4938;">${propertyUrl}</a>
        </p>
      </div>
    `,
  });
};

module.exports = {
  sendVerificationEmail,
  sendRegistrationOtpEmail,
  sendLoginOtpEmail: sendRegistrationOtpEmail,
  sendPropertyMatchEmail,
};