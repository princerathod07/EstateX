const express = require("express");
const router = express.Router();

const {
  protect,
  authorizeRoles,
} = require("../middlewares/authMiddleware");

const {
  getFavorites,
  addFavorite,
  removeFavorite,
} = require("../controllers/favoriteController");

// Only authenticated USER accounts can access favourites.
router.use(protect, authorizeRoles("USER"));

router.get("/", getFavorites);

router.post("/:propertyId", addFavorite);

router.delete("/:propertyId", removeFavorite);

module.exports = router;