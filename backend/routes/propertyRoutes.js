const express = require("express");
const router = express.Router();
const upload = require("../middlewares/uploadMiddleware");

const {uploadPropertyImages, deletePropertyImage} = require("../controllers/propertyImageController");
const { authorizeRoles } = require("../middlewares/authMiddleware");

const {
  createPropertyReport,
} = require("../controllers/propertyReportController");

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
router.post(
  "/:id/report",
  protect,
  authorizeRoles("USER"),
  createPropertyReport
);
router.get("/:id", getPropertyById);
router.patch("/:id", protect, updateProperty);
router.delete("/:id", protect, deleteProperty);
router.post(
  "/:id/images",
  protect,
  upload.array("images", 10),
  uploadPropertyImages
);
router.delete(
  "/:id/images/:imageId",
  protect,
  deletePropertyImage
);

module.exports = router;
