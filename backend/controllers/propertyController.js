const mongoose = require("mongoose");
const Property = require("../models/property");
const cloudinary = require("../config/cloudinary");

const isValidConfiguration = (propertyType, configuration) => {
  const residentialTypes = ["APARTMENT", "HOUSE", "VILLA"];

  if (residentialTypes.includes(propertyType)) {
    return configuration && configuration !== "Not Applicable";
  }

  if (["PLOT", "COMMERCIAL"].includes(propertyType)) {
    return configuration === "Not Applicable";
  }

  return false;
};

// 1. Create a new property
const createProperty = async (req, res) => {
  try {
    const {
      title,
      description,
      propertyType,
      price,
      address,
      city,
      state,
      propertyConfiguration,
      area,
      areaUnit,
      amenities,
    } = req.body;

    if (!isValidConfiguration(propertyType, propertyConfiguration || "Not Applicable"))
      return res.status(400).json({message: "Invalid property configuration for this property type"});

    const property = await Property.create({
      title,
      description,
      propertyType,
      price,
      address,
      city,
      state,
      propertyConfiguration: propertyConfiguration || "Not Applicable",
      area,
      areaUnit,
      amenities,
      owner: req.user.id,
    });

    return res.status(201).json({
      message: "Property created successfully",
      data: property,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to create property",
      error: error.message,
    });
  }
};

// 2. Get all available properties (Homepage)
const getAllProperties = async (req, res) => {
  try {
    const properties = await Property.find({ status: "AVAILABLE" })
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: properties.length,
      data: properties,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch properties",
      error: error.message,
    });
  }
};

// 3. Get a property by ID
const getPropertyById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    const property = await Property.findById(id)
      .populate("owner", "name email");

    if (!property)
      return res.status(404).json({message: "Property not found",});

    return res.status(200).json({data: property,});
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch property",
      error: error.message,
    });
  }
};

// 4. Update an existing property
const updateProperty = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid property ID",
      });
    }

    const property = await Property.findOne({
      _id: id,
      owner: req.user.id,
    });

    if (!property) {
      return res.status(404).json({
        message: "Property not found or you are not the owner",
      });
    }

    if (property.status === "SOLD") {
      return res.status(403).json({
        message: "Sold properties are read-only and cannot be modified",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "propertyType",
      "price",
      "address",
      "city",
      "state",
      "propertyConfiguration",
      "area",
      "areaUnit",
      "amenities",
      "status",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "Please provide at least one field to update",
      });
    }

    const updatedType =
      updates.propertyType || property.propertyType;

    const updatedConfiguration =
      updates.propertyConfiguration !== undefined
        ? updates.propertyConfiguration
        : property.propertyConfiguration;

    if (!isValidConfiguration(updatedType, updatedConfiguration)) {
      return res.status(400).json({
        message: "Invalid property configuration for this property type",
      });
    }

    // Automatically delete images when property is marked SOLD
    if (updates.status === "SOLD") {
      try {
        for (const image of property.images) {
          const result = await cloudinary.uploader.destroy(
            image.publicId,
            { resource_type: "image" }
          );

          // "not found" is acceptable because the image
          // may already have been deleted during a previous attempt.
          if (
            result.result !== "ok" &&
            result.result !== "not found"
          ) {
            throw new Error(
              `Cloudinary deletion failed for ${image.publicId}`
            );
          }
        }
      } catch (cloudinaryError) {
        console.error(
          "Cloudinary image cleanup failed:",
          cloudinaryError
        );

        return res.status(502).json({
          message:
            "Unable to delete all property images. Property status was not changed. Please retry.",
        });
      }

      // Clear image records after Cloudinary deletion succeeds
      property.images = [];
    }

    Object.assign(property, updates);

    await property.save();

    return res.status(200).json({
      message:
        updates.status === "SOLD"
          ? "Property marked as SOLD and all images deleted successfully"
          : "Property updated successfully",
      data: property,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to update property",
      error: error.message,
    });
  }
};


// 5. Delete a property
const deleteProperty = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id))
      return res.status(400).json({message: "Invalid property ID"});

    const property = await Property.findOne({
      _id: id,
      owner: req.user.id,
    });

    if (!property)
      return res.status(404).json({message: "Property not found or you are not the owner",});

    if (property.status === "SOLD")
      return res.status(403).json({message: "Sold properties cannot be deleted",});

    await property.deleteOne();

    return res.status(200).json({message: "Property deleted successfully",});
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete property",
      error: error.message,
    });
  }
};

// 6. Get properties belonging to the logged-in user
const getMyListings = async (req, res) => {
  try {
    const properties = await Property.find({
      owner: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      count: properties.length,
      data: properties,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch your listings",
      error: error.message,
    });
  }
};

module.exports = {
  createProperty,
  getAllProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
  getMyListings,
};
