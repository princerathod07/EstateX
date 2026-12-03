const mongoose = require("mongoose");

const siteVisitSchema = new mongoose.Schema(
  {
    inquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Inquiry",
      required: true,
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    requestedAt: {
      type: Date,
      required: true,
    },
    proposedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["PENDING", "RESCHEDULED", "ACCEPTED", "REJECTED"],
      default: "PENDING",
    },
  },
  { timestamps: true }
);

siteVisitSchema.index({ buyer: 1, createdAt: -1 });
siteVisitSchema.index({ owner: 1, createdAt: -1 });

module.exports =
  mongoose.models.SiteVisit ||
  mongoose.model("SiteVisit", siteVisitSchema);