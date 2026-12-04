
const mongoose = require("mongoose");
const User = require("../models/user");
const Property = require("../models/property");
const PropertyReport = require("../models/PropertyReport");
const Inquiry = require("../models/Inquiry");
const SiteVisit = require("../models/SiteVisit");
const { createNotification } = require("../services/notificationService");
const Offer = require("../models/Offer");

// 1. Admin dashboard statistics
const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      totalProperties,
      availableProperties,
      soldProperties,
      totalReports,
      pendingReports,
      totalInquiries,
      totalSiteVisits,
      totalOffers,
    ] = await Promise.all([
      User.countDocuments({ role: "USER" }),
      User.countDocuments({ role: "USER", isActive: true }),
      User.countDocuments({ role: "USER", isActive: false }),
      Property.countDocuments(),
      Property.countDocuments({ status: "AVAILABLE" }),
      Property.countDocuments({ status: "SOLD" }),
      PropertyReport.countDocuments(),
      PropertyReport.countDocuments({ status: "PENDING" }),
      Inquiry.countDocuments(),
      SiteVisit.countDocuments(),
      Offer.countDocuments(),
    ]);

    return res.status(200).json({
      message: "Admin dashboard statistics fetched successfully",
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          inactive: inactiveUsers,
        },
        properties: {
          total: totalProperties,
          available: availableProperties,
          sold: soldProperties,
        },
        reports: {
          total: totalReports,
          pending: pendingReports,
        },
        inquiries: totalInquiries,
        siteVisits: totalSiteVisits,
        offers: totalOffers,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      message: "Failed to fetch admin dashboard statistics",
    });
  }
};

// 2. Get all users
const getAllUsers = async (req, res) => {
  try {
    const { search, status } = req.query;

    const filter = { role: "USER" };

    if (search && search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
      ];
    }

    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    } else if (status && status !== "all") {
      return res.status(400).json({
        message: "Invalid user status filter",
      });
    }

    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Users fetched successfully",
      data: users,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      message: "Failed to fetch users",
    });
  }
};

// 3. Activate or deactivate a user
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Only ordinary USER accounts can be managed here.
    if (user.role !== "USER") {
      return res.status(403).json({
        message: "Admin accounts cannot be modified here",
      });
    }

    if (
        !isActive &&
        user._id.toString() === req.user.id.toString()
        ) {
        return res.status(403).json({
            message: "You cannot deactivate your own account",
        });
        }

    user.isActive = isActive;
    await user.save();
        user.isActive = isActive;
    await user.save();

    // Notification failure must not undo the saved status change.
    try {
      await createNotification({
        recipient: user._id,
        type: "ACCOUNT_STATUS_UPDATE",
        title: isActive ? "Account Activated" : "Account Deactivated",
        message: isActive
          ? "Your EstateX account has been activated by an administrator."
          : "Your EstateX account has been deactivated by an administrator.",
        relatedUser: req.user.id,
      });
    } catch (notificationError) {
      console.error(
        "User status notification failed:",
        notificationError.message
      );
    }

    return res.status(200).json({
      message: isActive
        ? "User account activated successfully"
        : "User account deactivated successfully",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
      },
    });

    return res.status(200).json({
      message: isActive
        ? "User account activated successfully"
        : "User account deactivated successfully",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error("Update user status error:", error);

    return res.status(500).json({
      message: "Failed to update user status",
    });
  }
};

// 4. Get all property reports
const getAllReports = async (req, res) => {
  try {
    const { status } = req.query;

    const filter = {};

    if (status && status !== "all") {
      const allowedStatuses = [
        "PENDING",
        "REVIEWED",
        "RESOLVED",
        "DISMISSED",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid report status",
        });
      }

      filter.status = status;
    }

    const reports = await PropertyReport.find(filter)
      .populate("property")
      .populate("reporter", "name email")
      .populate("owner", "name email isActive")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Property reports fetched successfully",
      data: reports,
    });
  } catch (error) {
    console.error("Get reports error:", error);

    return res.status(500).json({
      message: "Failed to fetch property reports",
    });
  }
};

// 5. Review, resolve or dismiss a report
const updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid report ID",
      });
    }

    const allowedStatuses = [
      "REVIEWED",
      "RESOLVED",
      "DISMISSED",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid report status",
      });
    }

    const report = await PropertyReport.findById(id);

    if (!report) {
      return res.status(404).json({
        message: "Report not found",
      });
    }

    report.status = status;
    await report.save();

    return res.status(200).json({
      message: "Report status updated successfully",
      data: report,
    });
  } catch (error) {
    console.error("Update report status error:", error);

    return res.status(500).json({
      message: "Failed to update report status",
    });
  }
};

module.exports = {
  getAdminDashboard,
  getAllUsers,
  updateUserStatus,
  getAllReports,
  updateReportStatus,
};
