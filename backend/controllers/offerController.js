
const mongoose = require("mongoose");

const Offer = require("../models/Offer");
const Inquiry = require("../models/Inquiry");
const Property = require("../models/property");
const { createNotification } = require("../services/notificationService");

const populateOffer = (query) =>
  query
    .populate("property", "title city state price status")
    .populate("buyer", "name email phone")
    .populate("owner", "name email phone")
    .populate("inquiry", "status message")
    .populate("history.by", "name");

const isValidAmount = (amount) =>
  typeof amount === "number" &&
  Number.isFinite(amount) &&
  amount > 0;

// Notifications must never interrupt a successfully saved offer.
const sendOfferNotification = async (data) => {
  try {
    await createNotification(data);
  } catch (error) {
    console.error("Offer notification error:", error.message);
  }
};

// Buyer submits an offer
const createOffer = async (req, res) => {
  try {
    const { inquiryId, amount } = req.body;

    if (!mongoose.Types.ObjectId.isValid(inquiryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inquiry ID.",
      });
    }

    if (!isValidAmount(amount)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid offer amount.",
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
        message: "Only the buyer can submit an offer.",
      });
    }

    if (inquiry.status === "CLOSED") {
      return res.status(400).json({
        success: false,
        message: "Cannot submit an offer for a closed inquiry.",
      });
    }

    const property = await Property.findById(inquiry.property);

    if (!property || property.status !== "AVAILABLE") {
      return res.status(400).json({
        success: false,
        message: "This property is no longer available.",
      });
    }

    const existingOffer = await Offer.findOne({
      inquiry: inquiry._id,
    });

    if (existingOffer) {
      return res.status(409).json({
        success: false,
        message: "An offer already exists for this inquiry.",
      });
    }

    const offer = await Offer.create({
      inquiry: inquiry._id,
      property: inquiry.property,
      buyer: inquiry.buyer,
      owner: inquiry.owner,
      currentAmount: amount,
      status: "PENDING",
      history: [
        {
          action: "SUBMITTED",
          amount,
          by: req.user.id,
        },
      ],
    });

    // Notify the property owner about the new offer.
    await sendOfferNotification({
      recipient: inquiry.owner,
      type: "NEW_OFFER",
      title: "New Purchase Offer",
      message: `A buyer has submitted an offer of ₹${amount.toLocaleString("en-IN")} for ${property.title}.`,
      relatedProperty: property._id,
      relatedUser: req.user.id,
      relatedOffer: offer._id,
    });

    const populated = await populateOffer(
      Offer.findById(offer._id)
    );

    return res.status(201).json({
      success: true,
      message: "Offer submitted successfully.",
      offer: populated,
    });
  } catch (error) {
    console.error("Create offer error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An offer already exists for this inquiry.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to submit offer.",
    });
  }
};

// Get all offers involving the logged-in user
const getMyOffers = async (req, res) => {
  try {
    const userId = req.user.id;

    const offers = await populateOffer(
      Offer.find({
        $or: [{ buyer: userId }, { owner: userId }],
      }).sort({ updatedAt: -1 })
    );

    return res.status(200).json({
      success: true,
      count: offers.length,
      offers,
    });
  } catch (error) {
    console.error("Get offers error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve offers.",
    });
  }
};

// Owner responds to an offer; buyer responds to a counteroffer
const respondToOffer = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, counterAmount } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid offer ID.",
      });
    }

    const offer = await Offer.findById(id);

    if (!offer) {
      return res.status(404).json({
        success: false,
        message: "Offer not found.",
      });
    }

    const userId = req.user.id.toString();
    const buyerId = offer.buyer.toString();
    const ownerId = offer.owner.toString();

    let notification;

    if (userId === ownerId) {
      if (offer.status !== "PENDING") {
        return res.status(400).json({
          success: false,
          message: "This offer is no longer awaiting an owner response.",
        });
      }

      if (action === "ACCEPT") {
        offer.status = "ACCEPTED";

        offer.history.push({
          action: "ACCEPTED",
          amount: offer.currentAmount,
          by: req.user.id,
        });

        notification = {
          recipient: offer.buyer,
          type: "OFFER_UPDATE",
          title: "Offer Accepted",
          message: "The property owner has accepted your purchase offer.",
        };
      } else if (action === "REJECT") {
        offer.status = "REJECTED";

        offer.history.push({
          action: "REJECTED",
          amount: offer.currentAmount,
          by: req.user.id,
        });

        notification = {
          recipient: offer.buyer,
          type: "OFFER_UPDATE",
          title: "Offer Rejected",
          message: "The property owner has rejected your purchase offer.",
        };
      } else if (action === "COUNTER") {
        if (!isValidAmount(counterAmount)) {
          return res.status(400).json({
            success: false,
            message: "Enter a valid counteroffer amount.",
          });
        }

        if (counterAmount === offer.currentAmount) {
          return res.status(400).json({
            success: false,
            message: "Counteroffer must differ from the current offer.",
          });
        }

        offer.currentAmount = counterAmount;
        offer.status = "COUNTERED";

        offer.history.push({
          action: "COUNTERED",
          amount: counterAmount,
          by: req.user.id,
        });

        notification = {
          recipient: offer.buyer,
          type: "OFFER_UPDATE",
          title: "New Counteroffer Received",
          message: `The property owner has proposed a counteroffer of ₹${counterAmount.toLocaleString("en-IN")}.`,
        };
      } else {
        return res.status(400).json({
          success: false,
          message: "Invalid owner action.",
        });
      }
    } else if (userId === buyerId) {
      if (offer.status !== "COUNTERED") {
        return res.status(400).json({
          success: false,
          message: "There is no counteroffer awaiting your response.",
        });
      }

      if (action === "ACCEPT_COUNTER") {
        offer.status = "ACCEPTED";

        offer.history.push({
          action: "COUNTER_ACCEPTED",
          amount: offer.currentAmount,
          by: req.user.id,
        });

        notification = {
          recipient: offer.owner,
          type: "OFFER_UPDATE",
          title: "Counteroffer Accepted",
          message: "The buyer has accepted your counteroffer.",
        };
      } else if (action === "REJECT_COUNTER") {
        offer.status = "REJECTED";

        offer.history.push({
          action: "COUNTER_REJECTED",
          amount: offer.currentAmount,
          by: req.user.id,
        });

        notification = {
          recipient: offer.owner,
          type: "OFFER_UPDATE",
          title: "Counteroffer Rejected",
          message: "The buyer has rejected your counteroffer.",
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
        message: "You cannot update this offer.",
      });
    }

    await offer.save();

    // Notify the other party after the offer has been saved.
    await sendOfferNotification({
      ...notification,
      relatedProperty: offer.property,
      relatedUser: req.user.id,
      relatedOffer: offer._id,
    });

    const populated = await populateOffer(
      Offer.findById(offer._id)
    );

    return res.status(200).json({
      success: true,
      message: "Offer updated successfully.",
      offer: populated,
    });
  } catch (error) {
    console.error("Respond to offer error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update offer.",
    });
  }
};

module.exports = {
  createOffer,
  getMyOffers,
  respondToOffer,
};
