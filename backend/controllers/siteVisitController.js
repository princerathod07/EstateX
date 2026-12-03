
const mongoose = require("mongoose");

const SiteVisit = require("../models/SiteVisit");
const Inquiry = require("../models/Inquiry");
const Property = require("../models/property");
const { createNotification } = require("../services/notificationService");

const isValidFutureDate = (value) => {
  const date = new Date(value);

  return (
    !Number.isNaN(date.getTime()) &&
    date.getTime() > Date.now()
  );
};

const populateSiteVisit = (query) =>
  query
    .populate("property", "title city state price status")
    .populate("buyer", "name email phone")
    .populate("owner", "name email phone")
    .populate("inquiry", "status message");

// Notifications must never interrupt a successfully saved site visit.
const sendSiteVisitNotification = async (data) => {
  try {
    await createNotification(data);
  } catch (error) {
    console.error("Site visit notification error:", error.message);
  }
};

// Buyer creates a site visit request
const createSiteVisit = async (req, res) => {
  try {
    const { inquiryId, requestedAt } = req.body;

    if (!mongoose.Types.ObjectId.isValid(inquiryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inquiry ID.",
      });
    }

    if (!isValidFutureDate(requestedAt)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid future date and time.",
      });
    }

    const inquiry = await Inquiry.findById(inquiryId);

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found.",
      });
    }

    if (inquiry.buyer.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the buyer can request a site visit.",
      });
    }

    if (inquiry.status === "CLOSED") {
      return res.status(400).json({
        success: false,
        message: "Cannot request a visit for a closed inquiry.",
      });
    }

    const property = await Property.findById(inquiry.property);

    if (!property || property.status !== "AVAILABLE") {
      return res.status(400).json({
        success: false,
        message: "This property is no longer available.",
      });
    }

    const existingRequest = await SiteVisit.findOne({
      inquiry: inquiry._id,
      status: { $in: ["PENDING", "RESCHEDULED"] },
    });

    if (existingRequest) {
      return res.status(409).json({
        success: false,
        message: "An active site visit request already exists.",
      });
    }

    const siteVisit = await SiteVisit.create({
      inquiry: inquiry._id,
      property: inquiry.property,
      buyer: inquiry.buyer,
      owner: inquiry.owner,
      requestedAt: new Date(requestedAt),
    });

    // Notify the property owner.
    await sendSiteVisitNotification({
      recipient: inquiry.owner,
      type: "SITE_VISIT_REQUEST",
      title: "New Site Visit Request",
      message: `A buyer has requested a site visit for ${property.title}.`,
      relatedProperty: property._id,
      relatedUser: req.user.id,
      relatedSiteVisit: siteVisit._id,
    });

    const populated = await populateSiteVisit(
      SiteVisit.findById(siteVisit._id)
    );

    return res.status(201).json({
      success: true,
      message: "Site visit requested successfully.",
      siteVisit: populated,
    });
  } catch (error) {
    console.error("Create site visit error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to request site visit.",
    });
  }
};

// Get site visits for the logged-in buyer or owner
const getMySiteVisits = async (req, res) => {
  try {
    const userId = req.user.id;

    const siteVisits = await populateSiteVisit(
      SiteVisit.find({
        $or: [{ buyer: userId }, { owner: userId }],
      }).sort({ requestedAt: -1 })
    );

    return res.status(200).json({
      success: true,
      count: siteVisits.length,
      siteVisits,
    });
  } catch (error) {
    console.error("Get site visits error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve site visits.",
    });
  }
};

// Owner or buyer responds to a site visit
const respondToSiteVisit = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, proposedAt } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid site visit ID.",
      });
    }

    const siteVisit = await SiteVisit.findById(id);

    if (!siteVisit) {
      return res.status(404).json({
        success: false,
        message: "Site visit not found.",
      });
    }

    const userId = req.user.id.toString();
    const buyerId = siteVisit.buyer.toString();
    const ownerId = siteVisit.owner.toString();

    let notification;

    if (userId === ownerId) {
      if (siteVisit.status !== "PENDING") {
        return res.status(400).json({
          success: false,
          message: "This request is no longer awaiting an owner response.",
        });
      }

      if (action === "ACCEPT") {
        siteVisit.status = "ACCEPTED";

        notification = {
          recipient: siteVisit.buyer,
          type: "SITE_VISIT_UPDATE",
          title: "Site Visit Accepted",
          message: "The property owner has accepted your site visit request.",
        };
      } else if (action === "REJECT") {
        siteVisit.status = "REJECTED";

        notification = {
          recipient: siteVisit.buyer,
          type: "SITE_VISIT_UPDATE",
          title: "Site Visit Rejected",
          message: "The property owner has rejected your site visit request.",
        };
      } else if (action === "RESCHEDULE") {
        if (!isValidFutureDate(proposedAt)) {
          return res.status(400).json({
            success: false,
            message: "Please provide a valid proposed date and time.",
          });
        }

        siteVisit.proposedAt = new Date(proposedAt);
        siteVisit.status = "RESCHEDULED";

        notification = {
          recipient: siteVisit.buyer,
          type: "SITE_VISIT_UPDATE",
          title: "New Site Visit Time Proposed",
          message: "The property owner has proposed a new time for your site visit.",
        };
      } else {
        return res.status(400).json({
          success: false,
          message: "Invalid owner action.",
        });
      }
    } else if (userId === buyerId) {
      if (siteVisit.status !== "RESCHEDULED") {
        return res.status(400).json({
          success: false,
          message: "There is no proposed time awaiting your response.",
        });
      }

      if (action === "ACCEPT_PROPOSED") {
        siteVisit.status = "ACCEPTED";

        notification = {
          recipient: siteVisit.owner,
          type: "SITE_VISIT_UPDATE",
          title: "Proposed Visit Time Accepted",
          message: "The buyer has confirmed the proposed site visit time.",
        };
      } else if (action === "REJECT_PROPOSED") {
        siteVisit.status = "REJECTED";

        notification = {
          recipient: siteVisit.owner,
          type: "SITE_VISIT_UPDATE",
          title: "Proposed Visit Time Declined",
          message: "The buyer has declined the proposed site visit time.",
        };
      } else {
        return res.status(400).json({
          success: false,
          message: "Invalid buyer action.",
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        message: "You cannot update this site visit.",
      });
    }

    await siteVisit.save();

    // Notify the other party after the status has been saved.
    await sendSiteVisitNotification({
      ...notification,
      relatedProperty: siteVisit.property,
      relatedUser: req.user.id,
      relatedSiteVisit: siteVisit._id,
    });

    const populated = await populateSiteVisit(
      SiteVisit.findById(siteVisit._id)
    );

    return res.status(200).json({
      success: true,
      message: "Site visit updated successfully.",
      siteVisit: populated,
    });
  } catch (error) {
    console.error("Respond to site visit error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update site visit.",
    });
  }
};

module.exports = {
  createSiteVisit,
  getMySiteVisits,
  respondToSiteVisit,
};
