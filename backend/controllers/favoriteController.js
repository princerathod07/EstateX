const mongoose = require("mongoose");

const Favorite = require("../models/Favourite");
const Property = require("../models/property");

// GET /favorites
// Get all favourites belonging to the logged-in user.
const getFavorites = async (req, res) => {
  try {
    const favorites = await Favorite.find({
      user: req.user.id,
    })
      .populate({
        path: "property",
        populate: {
          path: "owner",
          select: "name email profilePicture",
        },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: favorites.length,
      favorites,
    });
  } catch (error) {
    console.error("Get favorites error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch favourite properties.",
    });
  }
};

// POST /favorites/:propertyId
// Add a property to favourites.
const addFavorite = async (req, res) => {
  try {
    const { propertyId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID.",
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
        message: "Only available properties can be favourited.",
      });
    }

    const existingFavorite = await Favorite.findOne({
      user: req.user.id,
      property: propertyId,
    });

    if (existingFavorite) {
      return res.status(409).json({
        success: false,
        message: "Property is already in your favourites.",
      });
    }

    const favorite = await Favorite.create({
      user: req.user.id,
      property: propertyId,
    });

    return res.status(201).json({
      success: true,
      message: "Property added to favourites.",
      favorite,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Property is already in your favourites.",
      });
    }

    console.error("Add favorite error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to add property to favourites.",
    });
  }
};

// DELETE /favorites/:propertyId
// Remove a property from favourites.
const removeFavorite = async (req, res) => {
  try {
    const { propertyId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID.",
      });
    }

    const favorite = await Favorite.findOneAndDelete({
      user: req.user.id,
      property: propertyId,
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: "Favourite property not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Property removed from favourites.",
    });
  } catch (error) {
    console.error("Remove favorite error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to remove property from favourites.",
    });
  }
};

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite,
};