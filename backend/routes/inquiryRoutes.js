
const express = require("express");
const router = express.Router();

const {
  protect,
  authorizeRoles,
} = require("../middlewares/authMiddleware");

const {
  createInquiry,
  getMyInquiries,
  getReceivedInquiries,
  updateInquiryStatus,
  deleteInquiry,
} = require("../controllers/inquiryController");

router.use(protect, authorizeRoles("USER"));

router.post("/:propertyId", createInquiry);

router.get("/my-inquiries", getMyInquiries);

router.get("/received", getReceivedInquiries);

router.patch("/:id/status", updateInquiryStatus);

router.delete("/:id", deleteInquiry);

module.exports = router;
