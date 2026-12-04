const express = require("express");
const {
  registerUser,
  verifyEmail,
  resendVerificationEmail,
  loginUser,
  googleAuth,
  verifyLoginOtp,
  resendLoginOtp,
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
router.post("/verify-login-otp", verifyLoginOtp);
router.post("/resend-login-otp", resendLoginOtp);
router.get("/me", protect, getMyProfile);
router.post("/logout", protect, logoutUser);

module.exports = router;