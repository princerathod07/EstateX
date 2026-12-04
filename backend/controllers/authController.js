const crypto = require("crypto");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/user");
const PendingRegistration = require("../models/PendingRegistration");
const {
  sendVerificationEmail,
  sendRegistrationOtpEmail,
} = require("../services/emailService");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const PENDING_REGISTRATION_TTL_MS = 30 * 60 * 1000; // 30 minutes
const MAX_OTP_ATTEMPTS = 5;
const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

const USER_OTP_FIELDS = {
  hash: "loginOtpHash",
  expires: "loginOtpExpires",
  attempts: "loginOtpAttempts",
  lastSentAt: "loginOtpLastSentAt",
};

const PENDING_OTP_FIELDS = {
  hash: "otpHash",
  expires: "otpExpires",
  attempts: "otpAttempts",
  lastSentAt: "otpLastSentAt",
};

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
      purpose: "ACCESS",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    }
  );
};

const generateOtpChallengeToken = (user, purpose = "REGISTER_OTP") => {
  return jwt.sign(
    {
      id: user._id,
      purpose,
    },
    process.env.OTP_SECRET || process.env.JWT_SECRET,
    { expiresIn: "5m" }
  );
};

const hashVerificationToken = (rawToken) => {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
};

const hashOtp = (userId, otp) => {
  return crypto
    .createHmac("sha256", process.env.OTP_SECRET || process.env.JWT_SECRET)
    .update(`${userId.toString()}:${otp}`)
    .digest("hex");
};

const verifyHashedOtp = (userId, otp, storedHash) => {
  const candidateHash = hashOtp(userId, otp);
  const a = Buffer.from(candidateHash, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

const maskEmail = (email) => {
  const [local, domain] = email.split("@");
  if (!domain) return email;
  const visible = local.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(local.length - 2, 2))}@${domain}`;
};

const isLegacyPreVerificationUser = (user) =>
  user.isEmailVerified === undefined || user.isEmailVerified === null;

const canLoginWithoutVerification = (user) =>
  user.role === "ADMIN" || isLegacyPreVerificationUser(user);

const formatUserResponse = (user) => ({
  _id: user._id,
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  profilePicture: user.profilePicture,
  role: user.role,
  isEmailVerified: user.role === "ADMIN" || user.isEmailVerified !== false,
});

const buildDirectLoginPayload = (user) => ({
  message: "Login successful",
  token: generateAccessToken(user),
  data: formatUserResponse(user),
});

const issueVerificationEmailForUser = async (user) => {
  const rawToken = crypto.randomBytes(32).toString("hex");
  user.emailVerificationTokenHash = hashVerificationToken(rawToken);
  user.emailVerificationExpires = new Date(Date.now() + VERIFICATION_TTL_MS);
  await user.save();

  const clientUrl = (process.env.CLIENT_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );
  const verificationUrl = `${clientUrl}/verify-email?token=${rawToken}`;

  await sendVerificationEmail({
    to: user.email,
    name: user.name,
    verificationUrl,
  });
};

const issueOtpChallengeForRecord = async ({
  record,
  purpose,
  fields,
  isNewPending = false,
}) => {
  const now = Date.now();
  const lastSentAt = record[fields.lastSentAt];

  if (lastSentAt && now - lastSentAt.getTime() < OTP_RESEND_COOLDOWN_MS) {
    const retryAfterSeconds = Math.ceil(
      (OTP_RESEND_COOLDOWN_MS - (now - lastSentAt.getTime())) / 1000
    );
    const err = new Error(
      `Please wait ${retryAfterSeconds}s before requesting another OTP.`
    );
    err.statusCode = 429;
    err.retryAfterSeconds = retryAfterSeconds;
    throw err;
  }

  const otp = crypto.randomInt(100000, 1000000).toString();
  record[fields.hash] = hashOtp(record._id, otp);
  record[fields.expires] = new Date(now + OTP_TTL_MS);
  record[fields.attempts] = 0;
  record[fields.lastSentAt] = new Date(now);
  if (fields === PENDING_OTP_FIELDS) {
    record.expiresAt = new Date(now + PENDING_REGISTRATION_TTL_MS);
  }
  await record.save();

  try {
    await sendRegistrationOtpEmail({
      to: record.email,
      name: record.name,
      otp,
    });
  } catch (emailError) {
    if (isNewPending) {
      await PendingRegistration.deleteOne({ _id: record._id });
    } else {
      record[fields.hash] = null;
      record[fields.expires] = null;
      record[fields.lastSentAt] = null;
      await record.save();
    }
    emailError.statusCode = emailError.statusCode || 503;
    throw emailError;
  }

  return {
    requiresOtp: true,
    isPendingRegistration: purpose === "REGISTER_PENDING_OTP",
    otpToken: generateOtpChallengeToken(record, purpose),
    maskedEmail: maskEmail(record.email),
    expiresInSeconds: OTP_TTL_MS / 1000,
    resendCooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
  };
};

const issueRegistrationOtpChallenge = (user) =>
  issueOtpChallengeForRecord({
    record: user,
    purpose: "REGISTER_OTP",
    fields: USER_OTP_FIELDS,
  });

const upsertPendingAndSendOtp = async ({ email, fieldsToSet }) => {
  let pending = await PendingRegistration.findOne({ email }).select(
    "+otpLastSentAt"
  );
  const isNewPending = !pending;

  if (isNewPending) {
    pending = new PendingRegistration({
      email,
      ...fieldsToSet,
    });
  } else {
    Object.assign(pending, fieldsToSet);
  }

  return issueOtpChallengeForRecord({
    record: pending,
    purpose: "REGISTER_PENDING_OTP",
    fields: PENDING_OTP_FIELDS,
    isNewPending,
  });
};

// 1. Register (email/password) -> stores pending registration & sends 6-digit OTP (account created only after OTP verification)
const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, profilePicture } = req.body;
    const trimmedName = typeof name === "string" ? name.trim() : "";

    if (!trimmedName || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email and password are required" });
    }
    if (trimmedName.length < 2 || trimmedName.length > 50) {
      return res
        .status(400)
        .json({ message: "Name must be between 2 and 50 characters" });
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters long" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const challenge = await upsertPendingAndSendOtp({
      email: normalizedEmail,
      fieldsToSet: {
        name: trimmedName,
        password: hashedPassword,
        phone: phone || null,
        profilePicture: profilePicture || null,
        googleId: undefined,
        authProviders: ["local"],
      },
    });

    return res.status(200).json({
      message:
        "Enter the 6-digit verification code sent to your email to complete your registration.",
      ...challenge,
    });
  } catch (error) {
    if (error.statusCode === 429) {
      return res.status(429).json({
        message: error.message,
        retryAfterSeconds: error.retryAfterSeconds,
      });
    }
    if (error.statusCode === 503) {
      console.error("Registration OTP error:", error.message);
      return res.status(503).json({
        message:
          error.message ||
          "Could not send verification OTP email. Please try again.",
      });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email already registered" });
    }
    return res.status(500).json({ message: "Registration failed" });
  }
};

// 2. Verify email from link token
const verifyEmail = async (req, res) => {
  try {
    const rawToken = req.body?.token || req.query?.token;
    if (!rawToken) {
      return res.status(400).json({ message: "Verification token is required" });
    }

    const tokenHash = hashVerificationToken(rawToken);
    const user = await User.findOne({
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpires: { $gt: new Date() },
    }).select("+emailVerificationTokenHash +emailVerificationExpires");

    if (!user) {
      return res
        .status(400)
        .json({ message: "Verification link is invalid or has expired." });
    }

    user.isEmailVerified = true;
    user.emailVerificationTokenHash = null;
    user.emailVerificationExpires = null;
    await user.save();

    return res.status(200).json({
      message: "Email verified successfully. You can now sign in.",
    });
  } catch (error) {
    return res.status(500).json({ message: "Email verification failed" });
  }
};

// 3. Resend verification link (if link expired)
const resendVerificationEmail = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+emailVerificationExpires"
    );

    // Return generic 200 to prevent account enumeration when email doesn't exist
    if (!user || canLoginWithoutVerification(user) || user.isEmailVerified) {
      return res.status(200).json({
        message:
          "If this account exists and is unverified, a verification email has been sent.",
      });
    }

    await issueVerificationEmailForUser(user);

    return res.status(200).json({
      message: "Verification email sent. Please check your inbox.",
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to resend verification email" });
  }
};

// 4. Password Login -> checks verification, sends 6-digit OTP (no JWT yet)
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password +loginOtpLastSentAt"
    );

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!user.password) {
      return res.status(400).json({
        message:
          "This account was created with Google. Please use Continue with Google.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: "Your account is inactive" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Verified users, admins, and pre-update users sign in directly without OTP
    if (canLoginWithoutVerification(user) || user.isEmailVerified === true) {
      return res.status(200).json(buildDirectLoginPayload(user));
    }

    // Post-update account that never finished registration OTP -> send verification OTP
    const challenge = await issueRegistrationOtpChallenge(user);

    return res.status(200).json({
      message: "Please verify your email using the 6-digit code sent to your inbox.",
      ...challenge,
    });
  } catch (error) {
    if (error.statusCode === 429) {
      return res.status(429).json({
        message: error.message,
        retryAfterSeconds: error.retryAfterSeconds,
      });
    }
    return res.status(500).json({
      message: error.message || "Login failed",
    });
  }
};

const verifyGoogleUserPayload = async ({ credential, accessToken }) => {
  if (credential) {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    return ticket.getPayload();
  }

  const tokenInfo = await googleClient.getTokenInfo(accessToken);
  if (
    process.env.GOOGLE_CLIENT_ID &&
    tokenInfo?.aud !== process.env.GOOGLE_CLIENT_ID
  ) {
    throw new Error("Google token audience mismatch");
  }

  const userInfoRes = await fetch(
    "https://www.googleapis.com/oauth2/v3/userinfo",
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(10000),
    }
  );
  if (!userInfoRes.ok) {
    throw new Error("Failed to fetch Google user profile");
  }

  return userInfoRes.json();
};

// 5. Continue with Google -> login mode requires existing user; register mode creates & sends OTP
const googleAuth = async (req, res) => {
  try {
    const { credential, accessToken, mode = "register" } = req.body;
    if (!credential && !accessToken) {
      return res.status(400).json({ message: "Google credential is required" });
    }

    let payload;
    try {
      payload = await verifyGoogleUserPayload({ credential, accessToken });
    } catch (tokenErr) {
      console.error("Google token verification error:", tokenErr.message);
      return res.status(401).json({
        message: "Invalid Google token",
      });
    }

    if (!payload || !payload.email || !payload.email_verified) {
      return res.status(401).json({
        message: "Google account email must be verified.",
      });
    }

    const normalizedEmail = payload.email.toLowerCase().trim();
    const googleId = payload.sub;

    let user = await User.findOne({
      $or: [{ googleId }, { email: normalizedEmail }],
    }).select("+loginOtpLastSentAt");

    if (!user) {
      if (mode === "login") {
        return res.status(404).json({
          message: "Account not found. Please register first.",
          requiresRegistration: true,
        });
      }

      const challenge = await upsertPendingAndSendOtp({
        email: normalizedEmail,
        fieldsToSet: {
          name: (payload.name || normalizedEmail.split("@")[0]).slice(0, 50),
          password: null,
          phone: null,
          googleId,
          profilePicture: payload.picture || null,
          authProviders: ["google"],
        },
      });

      return res.status(200).json({
        message:
          "Enter the 6-digit verification code sent to your email to finish creating your account.",
        ...challenge,
      });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: "Your account is inactive" });
    }

    // Link Google account to existing account & preserve role (ADMIN/USER)
    let modified = false;
    if (!user.googleId) {
      user.googleId = googleId;
      modified = true;
    }
    if (!user.authProviders.includes("google")) {
      user.authProviders.push("google");
      modified = true;
    }
    if (!user.profilePicture && payload.picture) {
      user.profilePicture = payload.picture;
      modified = true;
    }
    if (modified) {
      await user.save();
    }

    // Verified users, admins, and pre-update users sign in directly without OTP
    if (canLoginWithoutVerification(user) || user.isEmailVerified === true) {
      return res.status(200).json(buildDirectLoginPayload(user));
    }

    // Unfinished registration -> require 6-digit email OTP
    const challenge = await issueRegistrationOtpChallenge(user);

    return res.status(200).json({
      message:
        "Please verify your email using the 6-digit code sent to your inbox.",
      ...challenge,
    });
  } catch (error) {
    console.error("Google auth error:", error);

    if (error.statusCode === 429) {
      return res.status(429).json({
        message: error.message,
        retryAfterSeconds: error.retryAfterSeconds,
      });
    }

    if (error.statusCode === 503) {
      return res.status(503).json({
        message:
          error.message ||
          "Could not send verification OTP email. Please try again.",
      });
    }

    return res.status(500).json({
      message: error.message || "Google authentication failed",
    });
  }
};

const verifyOtpSessionToken = (otpToken) => {
  const decoded = jwt.verify(
    otpToken,
    process.env.OTP_SECRET || process.env.JWT_SECRET
  );
  if (
    decoded.purpose !== "REGISTER_PENDING_OTP" &&
    decoded.purpose !== "REGISTER_OTP" &&
    decoded.purpose !== "LOGIN_OTP"
  ) {
    const err = new Error("Invalid OTP session token.");
    err.statusCode = 401;
    throw err;
  }
  return decoded;
};

const verifyOtpForRecord = async ({ record, cleanOtp, fields }) => {
  const otpHash = record[fields.hash];
  const otpExpires = record[fields.expires];

  if (!otpHash || !otpExpires) {
    return {
      ok: false,
      status: 400,
      message: "No active OTP found. Please request a new code.",
    };
  }

  if (Date.now() > otpExpires.getTime()) {
    record[fields.hash] = null;
    record[fields.expires] = null;
    record[fields.attempts] = 0;
    await record.save();
    return {
      ok: false,
      status: 400,
      message: "OTP has expired. Please request a new code.",
    };
  }

  if (record[fields.attempts] >= MAX_OTP_ATTEMPTS) {
    record[fields.hash] = null;
    record[fields.expires] = null;
    await record.save();
    return {
      ok: false,
      status: 429,
      message: "Too many incorrect OTP attempts. Please request a new code.",
    };
  }

  const isValid = verifyHashedOtp(record._id, cleanOtp, otpHash);
  if (!isValid) {
    record[fields.attempts] += 1;
    const remaining = MAX_OTP_ATTEMPTS - record[fields.attempts];
    if (remaining <= 0) {
      record[fields.hash] = null;
      record[fields.expires] = null;
    }
    await record.save();

    return {
      ok: false,
      status: 401,
      message:
        remaining > 0
          ? `Invalid OTP. ${remaining} attempt(s) remaining.`
          : "Too many incorrect attempts. Please request a new code.",
    };
  }

  return { ok: true };
};

// 6. Verify 6-digit registration OTP -> creates user (for pending signups) or activates legacy unverified user & issues JWT
const verifyRegistrationOtp = async (req, res) => {
  try {
    const { otpToken, otp } = req.body;
    if (!otpToken || !otp) {
      return res
        .status(400)
        .json({ message: "OTP token and 6-digit code are required" });
    }

    const cleanOtp = String(otp).trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({ message: "OTP must be a 6-digit code" });
    }

    let decoded;
    try {
      decoded = verifyOtpSessionToken(otpToken);
    } catch (err) {
      return res.status(401).json({
        message:
          err.statusCode === 401
            ? err.message
            : "Verification session expired. Please register or sign in again.",
      });
    }

    if (decoded.purpose === "REGISTER_PENDING_OTP") {
      const pending = await PendingRegistration.findById(decoded.id).select(
        "+password +otpHash +otpExpires +otpAttempts"
      );

      if (!pending) {
        return res.status(401).json({
          message: "Registration session expired. Please register again.",
        });
      }

      const existingUser = await User.findOne(
        pending.googleId
          ? { $or: [{ email: pending.email }, { googleId: pending.googleId }] }
          : { email: pending.email }
      );
      if (existingUser) {
        await PendingRegistration.deleteOne({ _id: pending._id });
        return res
          .status(409)
          .json({ message: "Email already registered. Please sign in." });
      }

      const verification = await verifyOtpForRecord({
        record: pending,
        cleanOtp,
        fields: PENDING_OTP_FIELDS,
      });
      if (!verification.ok) {
        return res
          .status(verification.status)
          .json({ message: verification.message });
      }

      const userPayload = {
        name: pending.name,
        email: pending.email,
        phone: pending.phone || null,
        profilePicture: pending.profilePicture || null,
        role: "USER",
        isActive: true,
        authProviders: pending.authProviders,
        isEmailVerified: true,
      };
      if (pending.password) {
        userPayload.password = pending.password;
      }
      if (pending.googleId) {
        userPayload.googleId = pending.googleId;
      }

      const user = await User.create(userPayload);
      await PendingRegistration.deleteOne({ _id: pending._id });

      return res.status(201).json({
        ...buildDirectLoginPayload(user),
        message: "Account created and email verified successfully",
      });
    }

    const user = await User.findById(decoded.id).select(
      "+loginOtpHash +loginOtpExpires +loginOtpAttempts"
    );

    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Account unavailable" });
    }

    const verification = await verifyOtpForRecord({
      record: user,
      cleanOtp,
      fields: USER_OTP_FIELDS,
    });
    if (!verification.ok) {
      return res
        .status(verification.status)
        .json({ message: verification.message });
    }

    // Success: mark email verified, clear OTP fields, and issue access JWT
    user.isEmailVerified = true;
    user.emailVerificationTokenHash = null;
    user.emailVerificationExpires = null;
    user.loginOtpHash = null;
    user.loginOtpExpires = null;
    user.loginOtpAttempts = 0;
    await user.save();

    return res.status(200).json({
      ...buildDirectLoginPayload(user),
      message: "Email verified successfully",
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ message: "Email already registered. Please sign in." });
    }
    return res.status(500).json({ message: "OTP verification failed" });
  }
};

// 7. Resend registration OTP (enforces cooldown)
const resendRegistrationOtp = async (req, res) => {
  try {
    const { otpToken } = req.body;
    if (!otpToken) {
      return res.status(400).json({ message: "OTP session token is required" });
    }

    let decoded;
    try {
      decoded = verifyOtpSessionToken(otpToken);
    } catch (err) {
      return res.status(401).json({
        message:
          err.statusCode === 401
            ? err.message
            : "Verification session expired. Please register or sign in again.",
      });
    }

    if (decoded.purpose === "REGISTER_PENDING_OTP") {
      const pending = await PendingRegistration.findById(decoded.id).select(
        "+otpLastSentAt"
      );
      if (!pending) {
        return res.status(401).json({
          message: "Registration session expired. Please register again.",
        });
      }

      const existingUser = await User.exists({ email: pending.email });
      if (existingUser) {
        await PendingRegistration.deleteOne({ _id: pending._id });
        return res.status(400).json({
          message: "Email is already verified. Please sign in.",
        });
      }

      const challenge = await issueOtpChallengeForRecord({
        record: pending,
        purpose: "REGISTER_PENDING_OTP",
        fields: PENDING_OTP_FIELDS,
      });

      return res.status(200).json({
        message: "A new verification code has been sent to your email.",
        ...challenge,
      });
    }

    const user = await User.findById(decoded.id).select("+loginOtpLastSentAt");
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Account unavailable" });
    }

    if (user.isEmailVerified === true) {
      return res.status(400).json({
        message: "Email is already verified. Please sign in.",
      });
    }

    const challenge = await issueRegistrationOtpChallenge(user);

    return res.status(200).json({
      message: "A new verification code has been sent to your email.",
      ...challenge,
    });
  } catch (error) {
    if (error.statusCode === 429) {
      return res.status(429).json({
        message: error.message,
        retryAfterSeconds: error.retryAfterSeconds,
      });
    }
    if (error.statusCode === 503) {
      return res.status(503).json({
        message: error.message || "Failed to resend OTP",
      });
    }
    return res.status(500).json({
      message: error.message || "Failed to resend OTP",
    });
  }
};

const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Profile fetched successfully",
      data: user,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch profile" });
  }
};

const logoutUser = async (req, res) => {
  return res.status(200).json({ message: "Logout successful." });
};

module.exports = {
  registerUser,
  verifyEmail,
  resendVerificationEmail,
  loginUser,
  googleAuth,
  verifyRegistrationOtp,
  resendRegistrationOtp,
  verifyLoginOtp: verifyRegistrationOtp,
  resendLoginOtp: resendRegistrationOtp,
  getMyProfile,
  logoutUser,
};