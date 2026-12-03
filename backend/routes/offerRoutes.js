const express = require("express");
const router = express.Router();

const {
  protect,
  authorizeRoles,
} = require("../middlewares/authMiddleware");

const {
  createOffer,
  getMyOffers,
  respondToOffer,
} = require("../controllers/offerController");

router.use(protect, authorizeRoles("USER"));

router.post("/", createOffer);
router.get("/", getMyOffers);
router.patch("/:id/respond", respondToOffer);

module.exports = router;