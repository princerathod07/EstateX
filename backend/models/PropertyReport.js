
const mongoose = require("mongoose");

const propertyReportSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reason: {
      type: String,
      enum: [
        "FAKE_LISTING",
        "MISLEADING_INFORMATION",
        "DUPLICATE_LISTING",
        "SUSPICIOUS_ACTIVITY",
        "INAPPROPRIATE_CONTENT",
        "OTHER",
      ],
      required: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    status: {
      type: String,
      enum: ["PENDING", "REVIEWED", "RESOLVED", "DISMISSED"],
      default: "PENDING",
    },
  },
  { timestamps: true }
);

// A user can report a particular property only once.
propertyReportSchema.index(
  { property: 1, reporter: 1 },
  { unique: true }
);

propertyReportSchema.index({ status: 1, createdAt: -1 });

const PropertyReport =
  mongoose.models.PropertyReport ||
  mongoose.model("PropertyReport", propertyReportSchema);

module.exports = PropertyReport;
