const Notification = require("../models/Notification");
const { getIO } = require("../config/socket");

const createNotification = async ({
  recipient,
  type,
  title,
  message,
  relatedProperty = null,
  relatedUser = null,
  relatedSiteVisit = null,
  relatedOffer = null,
  relatedReport = null,
}) => {
  const notification = await Notification.create({
    recipient,
    type,
    title,
    message,
    relatedProperty,
    relatedUser,
    relatedSiteVisit,
    relatedOffer,
    relatedReport,
  });

  try {
    const io = getIO();
    io.to(recipient.toString()).emit("newNotification", notification);
  } catch (error) {
    console.error("Socket notification delivery failed:", error.message);
  }

  return notification;
};

module.exports = {
  createNotification,
};