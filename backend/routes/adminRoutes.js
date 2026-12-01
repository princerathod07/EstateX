const express = require("express");
const {getAdminDashboard} = require("../controllers/adminController");
const {protect, authorizeRoles} = require("../middlewares/authMiddleware");

const router = express.Router();

router.get("/dashboard",protect,authorizeRoles("ADMIN"),getAdminDashboard);

module.exports = router;