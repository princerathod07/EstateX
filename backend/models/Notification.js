const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: [
        "NEW_MATCHING_PROPERTY",
        "NEW_INQUIRY",
        "NEW_MESSAGE",
        "SITE_VISIT_REQUEST",
        "SITE_VISIT_UPDATE",
        "NEW_OFFER",
        "OFFER_UPDATE",
        "ACCOUNT_STATUS_UPDATE",
        "NEW_PROPERTY_REPORT",
      ],
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    relatedProperty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      default: null,
    },

    relatedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    relatedSiteVisit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SiteVisit",
      default: null,
    },

    relatedOffer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Offer",
      default: null,
    },

    relatedReport: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PropertyReport",
      default: null,
    },

    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Notification ||
  mongoose.model("Notification", notificationSchema);