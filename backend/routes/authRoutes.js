const express = require("express");
const {
  registerUser,
  verifyEmail,
  resendVerificationEmail,
  loginUser,
  googleAuth,
  verifyRegistrationOtp,
  resendRegistrationOtp,
  getMyProfile,
  logoutUser,
} = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/verify-email", verifyEmail);
router.post("/resend-verification", resendVerificationEmail);
router.post("/login", loginUser);
router.post("/google", googleAuth);
router.post("/verify-registration-otp", verifyRegistrationOtp);
router.post("/resend-registration-otp", resendRegistrationOtp);
router.post("/verify-login-otp", verifyRegistrationOtp);
router.post("/resend-login-otp", resendRegistrationOtp);
router.get("/me", protect, getMyProfile);
router.post("/logout", protect, logoutUser);

module.exports = router;