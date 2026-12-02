const Notification = require("../models/Notification");
const { getIO } = require("../config/socket");

const createNotification = async ({
  recipient,
  type,
  title,
  message,
  relatedProperty = null,
  relatedUser = null,
}) => {
  // Step 1: Save notification in MongoDB
  const notification = await Notification.create({
    recipient,
    type,
    title,
    message,
    relatedProperty,
    relatedUser,
  });

  // Step 2: Send real-time notification
  // Failure here must not affect the saved notification.
  try {
    const io = getIO();

    io.to(recipient.toString()).emit(
      "newNotification",
      notification
    );
  } catch (error) {
    console.error("Real-time notification delivery failed:", error.message);
  }

  return notification;
};

module.exports = {
  createNotification,
};