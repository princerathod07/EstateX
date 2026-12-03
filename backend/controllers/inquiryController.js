
const mongoose = require("mongoose");
const Inquiry = require("../models/Inquiry");
const Property = require("../models/property");
const User = require("../models/user");
const { createNotification } = require("../services/notificationService");

// @desc   Submit an inquiry for a property
// @route  POST /inquiries/:propertyId
// @access USER
const createInquiry = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const { message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID.",
      });
    }

    if (
      typeof message !== "string" ||
      message.trim().length < 10 ||
      message.trim().length > 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "Message must contain between 10 and 1000 characters.",
      });
    }

    const property = await Property.findById(propertyId);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found.",
      });
    }

    if (property.status !== "AVAILABLE") {
      return res.status(400).json({
        success: false,
        message: "You cannot enquire about a sold property.",
      });
    }

    if (property.owner.toString() === req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You cannot enquire about your own property.",
      });
    }

    const existingInquiry = await Inquiry.findOne({
      buyer: req.user.id,
      property: propertyId,
    });

    if (existingInquiry) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted an inquiry for this property.",
        inquiry: existingInquiry,
      });
    }

    let inquiry;

    try {
      inquiry = await Inquiry.create({
        property: propertyId,
        buyer: req.user.id,
        owner: property.owner,
        message: message.trim(),
      });
    } catch (error) {
      // Handles simultaneous duplicate submissions.
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "You have already submitted an inquiry for this property.",
        });
      }

      throw error;
    }

    // Notification failure must not undo the saved inquiry.
    try {
      const buyer = await User.findById(req.user.id).select("name");

      await createNotification({
        recipient: property.owner,
        type: "NEW_INQUIRY",
        title: "New Property Inquiry",
        message: `${buyer?.name || "A buyer"} is interested in your property: ${property.title}.`,
        relatedProperty: property._id,
        relatedUser: req.user.id,
      });
    } catch (notificationError) {
      console.error(
        "Inquiry notification failed:",
        notificationError.message
      );
    }

    const populatedInquiry = await Inquiry.findById(inquiry._id)
      .populate("property", "title city state price images status")
      .populate("buyer", "name email phone profilePicture")
      .populate("owner", "name email");

    return res.status(201).json({
      success: true,
      message: "Your inquiry has been submitted successfully.",
      inquiry: populatedInquiry,
    });
  } catch (error) {
    console.error("Create inquiry error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit inquiry.",
    });
  }
};

// @desc   Get inquiries submitted by logged-in buyer
// @route  GET /inquiries/my-inquiries
// @access USER
const getMyInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find({
      buyer: req.user.id,
    })
      .populate("property", "title city state price images status")
      .populate("owner", "name email phone profilePicture")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: inquiries.length,
      inquiries,
    });
  } catch (error) {
    console.error("Get my inquiries error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your inquiries.",
    });
  }
};

// @desc   Get inquiries received by logged-in owner
// @route  GET /inquiries/received
// @access USER
const getReceivedInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find({
      owner: req.user.id,
    })
      .populate("property", "title city state price images status")
      .populate("buyer", "name email phone profilePicture")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: inquiries.length,
      inquiries,
    });
  } catch (error) {
    console.error("Get received inquiries error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch received inquiries.",
    });
  }
};

// @desc   Update inquiry status
// @route  PATCH /inquiries/:id/status
// @access Property owner
const updateInquiryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inquiry ID.",
      });
    }

    const allowedStatuses = ["PENDING", "CONTACTED", "CLOSED"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inquiry status.",
      });
    }

    const inquiry = await Inquiry.findOne({
      _id: id,
      owner: req.user.id,
    });

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found.",
      });
    }

    inquiry.status = status;
    await inquiry.save();

    const updatedInquiry = await Inquiry.findById(inquiry._id)
      .populate("property", "title city state price images status")
      .populate("buyer", "name email phone profilePicture")
      .populate("owner", "name email");

    return res.status(200).json({
      success: true,
      message: "Inquiry status updated successfully.",
      inquiry: updatedInquiry,
    });
  } catch (error) {
    console.error("Update inquiry status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update inquiry status.",
    });
  }
};

// @desc   Delete inquiry submitted by logged-in buyer
// @route  DELETE /inquiries/:id
// @access Buyer who created the inquiry
const deleteInquiry = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inquiry ID.",
      });
    }

    const inquiry = await Inquiry.findOneAndDelete({
      _id: id,
      buyer: req.user.id,
    });

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found or you are not allowed to delete it.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Inquiry deleted successfully.",
    });
  } catch (error) {
    console.error("Delete inquiry error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete inquiry.",
    });
  }
};

module.exports = {
  createInquiry,
  getMyInquiries,
  getReceivedInquiries,
  updateInquiryStatus,
  deleteInquiry,
};
