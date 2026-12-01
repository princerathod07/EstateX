const User = require("../models/User");

const updateMyProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2)
        return res.status(400).json({message: "Name must contain at least 2 characters",});

      updates.name = name.trim();
    }

    if (phone !== undefined) {
      updates.phone = phone?.trim() || null;
    }

    if (Object.keys(updates).length === 0) 
      return res.status(400).json({message: "Please provide at least one field to update",});

    const updatedUser = await User.findByIdAndUpdate(req.user.id,{ $set: updates },{new: true,runValidators: true,}).select("-password");

    if (!updatedUser)
      return res.status(404).json({message: "User not found",});

    return res.status(200).json({
      message: "Profile updated successfully",
      data: updatedUser
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update profile",
      error: error.message,
    });
  }
};

module.exports = { updateMyProfile };
