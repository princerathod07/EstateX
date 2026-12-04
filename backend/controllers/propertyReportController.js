const mongoose = require("mongoose");
const Property = require("../models/property");
const PropertyReport = require("../models/PropertyReport");
const User = require("../models/user");
const { createNotification } = require("../services/notificationService");

const createPropertyReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, description } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    const allowedReasons = [
      "FAKE_LISTING",
      "MISLEADING_INFORMATION",
      "DUPLICATE_LISTING",
      "SUSPICIOUS_ACTIVITY",
      "INAPPROPRIATE_CONTENT",
      "OTHER",
    ];

    if (!allowedReasons.includes(reason)) {
      return res.status(400).json({
        message: "Please select a valid report reason",
      });
    }

    if (
      description !== undefined &&
      (typeof description !== "string" ||
        description.trim().length > 1000)
    ) {
      return res.status(400).json({
        message: "Description must be 1000 characters or fewer",
      });
    }

    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    if (property.owner.toString() === req.user.id.toString()) {
      return res.status(403).json({
        message: "You cannot report your own property",
      });
    }

    const report = await PropertyReport.create({
      property: property._id,
      reporter: req.user.id,
      owner: property.owner,
      reason,
      description: description?.trim() || "",
    });

    // Notify all active admins without failing report creation if delivery fails.
    try {
      const [admins, reporter] = await Promise.all([
        User.find({ role: "ADMIN", isActive: true }).select("_id"),
        User.findById(req.user.id).select("name"),
      ]);

      const formattedReason = reason.replaceAll("_", " ").toLowerCase();

      await Promise.allSettled(
        admins.map((admin) =>
          createNotification({
            recipient: admin._id,
            type: "NEW_PROPERTY_REPORT",
            title: "New Property Report",
            message: `${reporter?.name || "A user"} reported "${property.title}" for ${formattedReason}.`,
            relatedProperty: property._id,
            relatedUser: req.user.id,
            relatedReport: report._id,
          })
        )
      );
    } catch (notificationError) {
      console.error(
        "Property report admin notification failed:",
        notificationError.message
      );
    }

    return res.status(201).json({
      message: "Property reported successfully",
      data: report,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already reported this property",
      });
    }

    console.error("Create property report error:", error);

    return res.status(500).json({
      message: "Failed to submit property report",
    });
  }
};

module.exports = {
  createPropertyReport,
};