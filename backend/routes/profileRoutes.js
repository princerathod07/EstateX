const express = require("express");
const router = express.Router();

const { updateMyProfile } = require("../controllers/profileController");
const { protect } = require("../middlewares/authMiddleware");

router.patch("/me", protect, updateMyProfile);

module.exports = router;
