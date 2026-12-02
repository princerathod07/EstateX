const BuyerPreference = require("../models/BuyerPreference");

const ALLOWED_PROPERTY_TYPES = [
  "APARTMENT",
  "HOUSE",
  "VILLA",
  "PLOT",
  "COMMERCIAL",
];

// CREATE PREFERENCE
const createPreference = async (req, res) => {
  try {
    const { propertyTypes, minPrice, maxPrice } = req.body;

    if (!Array.isArray(propertyTypes) || propertyTypes.length === 0) {
      return res.status(400).json({
        message: "Select at least one preferred property type.",
      });
    }

    if (!propertyTypes.every((type) =>
      ALLOWED_PROPERTY_TYPES.includes(type)
    )) {
      return res.status(400).json({
        message: "Invalid property type selected.",
      });
    }

    if (
      minPrice === undefined ||
      maxPrice === undefined ||
      !Number.isFinite(minPrice) ||
      !Number.isFinite(maxPrice) ||
      minPrice < 0 ||
      maxPrice < minPrice
    ) {
      return res.status(400).json({
        message: "Please provide a valid minimum and maximum budget.",
      });
    }

    const existingPreference = await BuyerPreference.findOne({
      user: req.user.id,
    });

    if (existingPreference) {
      return res.status(409).json({
        message: "You already have a preference. Please update it instead.",
      });
    }

    const preference = await BuyerPreference.create({
      user: req.user.id,
      propertyTypes,
      minPrice,
      maxPrice,
    });

    return res.status(201).json({
      message: "Buyer preference created successfully.",
      data: preference,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You already have a preference.",
      });
    }

    console.error("Create preference error:", error);

    return res.status(500).json({
      message: "Server error while creating preference.",
    });
  }
};

// GET MY PREFERENCE
const getMyPreference = async (req, res) => {
  try {
    const preference = await BuyerPreference.findOne({
      user: req.user.id,
    });

    if (!preference) {
      return res.status(404).json({
        message: "No buyer preference found.",
      });
    }

    return res.status(200).json({
      message: "Buyer preference fetched successfully.",
      data: preference,
    });
  } catch (error) {
    console.error("Get preference error:", error);

    return res.status(500).json({
      message: "Server error while fetching preference.",
    });
  }
};

// UPDATE MY PREFERENCE
const updatePreference = async (req, res) => {
  try {
    const { propertyTypes, minPrice, maxPrice } = req.body;

    const preference = await BuyerPreference.findOne({
      user: req.user.id,
    });

    if (!preference) {
      return res.status(404).json({
        message: "No buyer preference found. Please create one first.",
      });
    }

    if (
      propertyTypes === undefined &&
      minPrice === undefined &&
      maxPrice === undefined
    ) {
      return res.status(400).json({
        message: "Please provide at least one field to update.",
      });
    }

    if (propertyTypes !== undefined) {
      if (
        !Array.isArray(propertyTypes) ||
        propertyTypes.length === 0 ||
        !propertyTypes.every((type) =>
          ALLOWED_PROPERTY_TYPES.includes(type)
        )
      ) {
        return res.status(400).json({
          message: "Please provide valid preferred property types.",
        });
      }

      preference.propertyTypes = propertyTypes;
    }

    if (minPrice !== undefined) {
      if (!Number.isFinite(minPrice) || minPrice < 0) {
        return res.status(400).json({
          message: "Minimum budget must be a valid non-negative number.",
        });
      }

      preference.minPrice = minPrice;
    }

    if (maxPrice !== undefined) {
      if (!Number.isFinite(maxPrice) || maxPrice < 0) {
        return res.status(400).json({
          message: "Maximum budget must be a valid non-negative number.",
        });
      }

      preference.maxPrice = maxPrice;
    }

    if (preference.maxPrice < preference.minPrice) {
      return res.status(400).json({
        message: "Maximum budget must be greater than or equal to minimum budget.",
      });
    }

    await preference.save();

    return res.status(200).json({
      message: "Buyer preference updated successfully.",
      data: preference,
    });
  } catch (error) {
    console.error("Update preference error:", error);

    return res.status(500).json({
      message: "Server error while updating preference.",
    });
  }
};

// DELETE MY PREFERENCE
const deletePreference = async (req, res) => {
  try {
    const preference = await BuyerPreference.findOneAndDelete({
      user: req.user.id,
    });

    if (!preference) {
      return res.status(404).json({
        message: "No buyer preference found.",
      });
    }

    return res.status(200).json({
      message: "Buyer preference deleted successfully.",
    });
  } catch (error) {
    console.error("Delete preference error:", error);

    return res.status(500).json({
      message: "Server error while deleting preference.",
    });
  }
};

module.exports = {
  createPreference,
  getMyPreference,
  updatePreference,
  deletePreference,
};
