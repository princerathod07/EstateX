const express = require("express");
const router = express.Router();

const {
  createPreference,
  getMyPreference,
  updatePreference,
  deletePreference,
} = require("../controllers/preferenceController");

const { protect, authorizeRoles } = require("../middlewares/authMiddleware");

// All preference routes are restricted to authenticated USER accounts
router.use(protect, authorizeRoles("USER"));

// Create preference
router.post("/", createPreference);

// Get logged-in user's preference
router.get("/me", getMyPreference);

// Update logged-in user's preference
router.patch("/me", updatePreference);

// Delete logged-in user's preference
router.delete("/me", deletePreference);

module.exports = router;
