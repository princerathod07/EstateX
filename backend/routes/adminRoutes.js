
const express = require("express");

const {
  getAdminDashboard,
  getAllUsers,
  updateUserStatus,
  getAllReports,
  updateReportStatus,
} = require("../controllers/adminController");

const {
  protect,
  authorizeRoles,
} = require("../middlewares/authMiddleware");

const router = express.Router();

router.use(protect, authorizeRoles("ADMIN"));

router.get("/dashboard", getAdminDashboard);

router.get("/users", getAllUsers);
router.patch("/users/:id/status", updateUserStatus);

router.get("/reports", getAllReports);
router.patch("/reports/:id/status", updateReportStatus);

module.exports = router;
