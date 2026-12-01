const express = require("express");
const router = express.Router();

const {
  createProperty,
  getAllProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
  getMyListings,
} = require("../controllers/propertyController");

const { protect } = require("../middlewares/authMiddleware");

// Public routes
router.get("/", getAllProperties);

// Protected routes
router.get("/my-listings", protect, getMyListings);
router.post("/", protect, createProperty);
router.get("/:id", getPropertyById);
router.patch("/:id", protect, updateProperty);
router.delete("/:id", protect, deleteProperty);

module.exports = router;
