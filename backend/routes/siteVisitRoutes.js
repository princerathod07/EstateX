const express = require("express");
const router = express.Router();

const {
  protect,
  authorizeRoles,
} = require("../middlewares/authMiddleware");

const {
  createSiteVisit,
  getMySiteVisits,
  respondToSiteVisit,
} = require("../controllers/siteVisitController");

router.use(protect, authorizeRoles("USER"));

router.post("/", createSiteVisit);
router.get("/", getMySiteVisits);
router.patch("/:id/respond", respondToSiteVisit);

module.exports = router;