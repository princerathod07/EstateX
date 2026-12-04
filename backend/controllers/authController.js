const crypto = require("crypto");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/user");
const {
  sendVerificationEmail,
  sendLoginOtpEmail,
} = require("../services/emailService");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_OTP_ATTEMPTS = 5;
const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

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

const generateOtpChallengeToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      purpose: "LOGIN_OTP",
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

const issueLoginOtpChallenge = async (user) => {
  const now = Date.now();
  if (
    user.loginOtpLastSentAt &&
    now - user.loginOtpLastSentAt.getTime() < OTP_RESEND_COOLDOWN_MS
  ) {
    const retryAfterSeconds = Math.ceil(
      (OTP_RESEND_COOLDOWN_MS - (now - user.loginOtpLastSentAt.getTime())) / 1000
    );
    const err = new Error(
      `Please wait ${retryAfterSeconds}s before requesting another OTP.`
    );
    err.statusCode = 429;
    err.retryAfterSeconds = retryAfterSeconds;
    throw err;
  }

  const otp = crypto.randomInt(100000, 1000000).toString();
  user.loginOtpHash = hashOtp(user._id, otp);
  user.loginOtpExpires = new Date(now + OTP_TTL_MS);
  user.loginOtpAttempts = 0;
  user.loginOtpLastSentAt = new Date(now);
  await user.save();

  await sendLoginOtpEmail({
    to: user.email,
    name: user.name,
    otp,
  });

  return {
    requiresOtp: true,
    otpToken: generateOtpChallengeToken(user),
    maskedEmail: maskEmail(user.email),
    expiresInSeconds: OTP_TTL_MS / 1000,
    resendCooldownSeconds: OTP_RESEND_COOLDOWN_MS / 1000,
  };
};

// 1. Register (email/password) -> sends verification link, does NOT issue JWT
const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, profilePicture } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email and password are required" });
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

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone || null,
      profilePicture: profilePicture || null,
      role: "USER",
      isActive: true,
      authProviders: ["local"],
      isEmailVerified: false,
    });

    await issueVerificationEmailForUser(user);

    return res.status(201).json({
      message:
        "Registration successful. Please check your email to verify your account before logging in.",
      requiresEmailVerification: true,
      email: user.email,
    });
  } catch (error) {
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

    // Admins and users registered before email verification was introduced can sign in directly
    if (canLoginWithoutVerification(user)) {
      return res.status(200).json(buildDirectLoginPayload(user));
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        message: "Please verify your email address before signing in.",
        requiresEmailVerification: true,
        email: user.email,
      });
    }

    const challenge = await issueLoginOtpChallenge(user);

    return res.status(200).json({
      message: "Verification code sent to your email.",
      ...challenge,
    });
  } catch (error) {
    if (error.statusCode === 429) {
      return res.status(429).json({
        message: error.message,
        retryAfterSeconds: error.retryAfterSeconds,
      });
    }
    return res.status(500).json({ message: "Login failed" });
  }
};

// 5. Continue with Google -> verifies ID token, creates/links account, sends OTP
const googleAuth = async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ message: "Google credential is required" });
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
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
      user = await User.create({
        name: (payload.name || normalizedEmail.split("@")[0]).slice(0, 50),
        email: normalizedEmail,
        googleId,
        profilePicture: payload.picture || null,
        role: "USER",
        isActive: true,
        isEmailVerified: true,
        authProviders: ["google"],
      });
    } else {
      if (!user.isActive) {
        return res.status(403).json({ message: "Your account is inactive" });
      }

      // Link Google account to existing verified-email account & preserve role (ADMIN/USER)
      let modified = false;
      if (!user.googleId) {
        user.googleId = googleId;
        modified = true;
      }
      if (!user.authProviders.includes("google")) {
        user.authProviders.push("google");
        modified = true;
      }
      if (!user.isEmailVerified) {
        user.isEmailVerified = true;
        user.emailVerificationTokenHash = null;
        user.emailVerificationExpires = null;
        modified = true;
      }
      if (!user.profilePicture && payload.picture) {
        user.profilePicture = payload.picture;
        modified = true;
      }
      if (modified) {
        await user.save();
      }
    }

    if (user.role === "ADMIN") {
      return res.status(200).json(buildDirectLoginPayload(user));
    }

    const challenge = await issueLoginOtpChallenge(user);

    return res.status(200).json({
      message: "Google sign-in verified. Enter the OTP sent to your email.",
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

    return res.status(500).json({
      message: error.message || "Google authentication failed",
    });
  }
};

// 6. Verify 6-digit login OTP -> ONLY place where access JWT is issued
const verifyLoginOtp = async (req, res) => {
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
      decoded = jwt.verify(
        otpToken,
        process.env.OTP_SECRET || process.env.JWT_SECRET
      );
    } catch {
      return res
        .status(401)
        .json({ message: "Login session expired. Please sign in again." });
    }

    if (decoded.purpose !== "LOGIN_OTP") {
      return res.status(401).json({ message: "Invalid OTP session token." });
    }

    const user = await User.findById(decoded.id).select(
      "+loginOtpHash +loginOtpExpires +loginOtpAttempts"
    );

    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Account unavailable" });
    }

    if (!user.loginOtpHash || !user.loginOtpExpires) {
      return res
        .status(400)
        .json({ message: "No active OTP found. Please request a new code." });
    }

    if (Date.now() > user.loginOtpExpires.getTime()) {
      user.loginOtpHash = null;
      user.loginOtpExpires = null;
      user.loginOtpAttempts = 0;
      await user.save();
      return res
        .status(400)
        .json({ message: "OTP has expired. Please request a new code." });
    }

    if (user.loginOtpAttempts >= MAX_OTP_ATTEMPTS) {
      user.loginOtpHash = null;
      user.loginOtpExpires = null;
      await user.save();
      return res.status(429).json({
        message: "Too many incorrect OTP attempts. Please request a new code.",
      });
    }

    const isValid = verifyHashedOtp(user._id, cleanOtp, user.loginOtpHash);
    if (!isValid) {
      user.loginOtpAttempts += 1;
      const remaining = MAX_OTP_ATTEMPTS - user.loginOtpAttempts;
      if (remaining <= 0) {
        user.loginOtpHash = null;
        user.loginOtpExpires = null;
      }
      await user.save();

      return res.status(401).json({
        message:
          remaining > 0
            ? `Invalid OTP. ${remaining} attempt(s) remaining.`
            : "Too many incorrect attempts. Please request a new code.",
      });
    }

    // Success: clear OTP fields and issue access JWT
    user.loginOtpHash = null;
    user.loginOtpExpires = null;
    user.loginOtpAttempts = 0;
    await user.save();

    const token = generateAccessToken(user);

    return res.status(200).json({
      message: "Login successful",
      token,
      data: formatUserResponse(user),
    });
  } catch (error) {
    return res.status(500).json({ message: "OTP verification failed" });
  }
};

// 7. Resend login OTP (enforces cooldown)
const resendLoginOtp = async (req, res) => {
  try {
    const { otpToken } = req.body;
    if (!otpToken) {
      return res.status(400).json({ message: "OTP session token is required" });
    }

    let decoded;
    try {
      decoded = jwt.verify(
        otpToken,
        process.env.OTP_SECRET || process.env.JWT_SECRET
      );
    } catch {
      return res
        .status(401)
        .json({ message: "Login session expired. Please sign in again." });
    }

    if (decoded.purpose !== "LOGIN_OTP") {
      return res.status(401).json({ message: "Invalid OTP session token." });
    }

    const user = await User.findById(decoded.id).select("+loginOtpLastSentAt");
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Account unavailable" });
    }

    const challenge = await issueLoginOtpChallenge(user);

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
    return res.status(500).json({ message: "Failed to resend OTP" });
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
  verifyLoginOtp,
  resendLoginOtp,
  getMyProfile,
  logoutUser,
};