const mongoose = require("mongoose");

const pendingRegistrationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      default: null,
      select: false,
    },
    phone: {
      type: String,
      trim: true,
      default: null,
    },
    profilePicture: {
      type: String,
      default: null,
    },
    googleId: {
      type: String,
      default: undefined,
    },
    authProviders: {
      type: [String],
      enum: ["local", "google"],
      default: ["local"],
    },

    // --- Registration OTP ---
    otpHash: {
      type: String,
      default: null,
      select: false,
    },
    otpExpires: {
      type: Date,
      default: null,
      select: false,
    },
    otpAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    otpLastSentAt: {
      type: Date,
      default: null,
      select: false,
    },

    // Auto-expire abandoned registrations after 30 minutes
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 60 * 1000),
      index: { expires: 0 },
    },
  },
  { timestamps: true }
);

const PendingRegistration =
  mongoose.models.PendingRegistration ||
  mongoose.model("PendingRegistration", pendingRegistrationSchema);

module.exports = PendingRegistration;
