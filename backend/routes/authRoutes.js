const express = require("express");
const {registerUser, loginUser, getMyProfile, logoutUser} = require("../controllers/authController");
const {protect} = require("../middlewares/authMiddleware");
const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getMyProfile);
router.post("/logout", protect, logoutUser);

module.exports = router;