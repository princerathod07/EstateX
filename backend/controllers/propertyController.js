const mongoose = require("mongoose");
const Property = require("../models/property");
const cloudinary = require("../config/cloudinary");
const Favorite = require("../models/Favourite");
const Inquiry = require("../models/Inquiry");
const SiteVisit = require("../models/SiteVisit");
const Offer = require("../models/Offer");
const Notification = require("../models/Notification");
const User = require("../models/user");
const PropertyReport = require("../models/PropertyReport");

const { getMatchingBuyers } = require("../services/propertyMatchingService");
const { createNotification } = require("../services/notificationService");
const { sendPropertyMatchEmail } = require("../services/emailService");

const notifyAndEmailMatchingBuyers = async (
  property,
  { skipAlreadyNotified = false } = {}
) => {
  const matchingResult = await getMatchingBuyers(property._id);
  let matchingBuyerUsers = matchingResult.buyerUsers || [];

  if (matchingBuyerUsers.length === 0) {
    return { notificationsCreated: 0, emailsSent: 0 };
  }

  if (skipAlreadyNotified) {
    const alreadyNotifiedIds = await Notification.find({
      relatedProperty: property._id,
      type: "NEW_MATCHING_PROPERTY",
      recipient: { $in: matchingBuyerUsers.map((user) => user._id) },
    }).distinct("recipient");

    const notifiedSet = new Set(alreadyNotifiedIds.map((id) => id.toString()));
    matchingBuyerUsers = matchingBuyerUsers.filter(
      (user) => !notifiedSet.has(user._id.toString())
    );
  }

  if (matchingBuyerUsers.length === 0) {
    return { notificationsCreated: 0, emailsSent: 0 };
  }

  const propertyBaseUrl = (
    process.env.PUBLIC_CLIENT_URL || "https://estatex-frontend-six.vercel.app"
  ).replace(/\/+$/, "");
  const propertyUrl = `${propertyBaseUrl}/property/${property._id}`;

  const [notificationResults, emailResults] = await Promise.all([
    Promise.allSettled(
      matchingBuyerUsers.map((buyer) =>
        createNotification({
          recipient: buyer._id,
          type: "NEW_MATCHING_PROPERTY",
          title: "New Property Matches Your Preferences",
          message: `${property.title} in ${property.city} matches your saved preferences.`,
          relatedProperty: property._id,
        })
      )
    ),
    Promise.allSettled(
      matchingBuyerUsers.map((buyer) =>
        sendPropertyMatchEmail({
          to: buyer.email,
          name: buyer.name,
          property,
          propertyUrl,
        })
      )
    ),
  ]);

  notificationResults.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error(
        `Notification failed for buyer ${matchingBuyerUsers[index]._id}:`,
        result.reason
      );
    }
  });

  emailResults.forEach((result, index) => {
    if (result.status === "rejected") {
      console.error(
        `Preference match email failed for buyer ${matchingBuyerUsers[index].email}:`,
        result.reason?.message || result.reason
      );
    }
  });

  return {
    notificationsCreated: notificationResults.filter(
      (result) => result.status === "fulfilled"
    ).length,
    emailsSent: emailResults.filter((result) => result.status === "fulfilled")
      .length,
  };
};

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

    if (
      !isValidConfiguration(
        propertyType,
        propertyConfiguration || "Not Applicable"
      )
    ) {
      return res.status(400).json({
        message: "Invalid property configuration for this property type",
      });
    }

    // Step 1: Save the property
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

    // Step 2: Find buyers whose preferences match this property and notify/email them
    let notificationsCreated = 0;
    let emailsSent = 0;

    try {
      const matchStats = await notifyAndEmailMatchingBuyers(property);
      notificationsCreated = matchStats.notificationsCreated;
      emailsSent = matchStats.emailsSent;
    } catch (notificationError) {
      console.error(
        "Property matching or notification process failed:",
        notificationError.message
      );
    }

    // Step 3: Return successful property creation response
    return res.status(201).json({
      message: "Property created successfully",
      notificationsCreated,
      emailsSent,
      data: property,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to create property",
      error: error.message,
    });
  }
};

// 2. Get all available properties with search, filters, sorting and pagination
const getAllProperties = async (req, res) => {
  try {
    const {
      search,
      propertyType,
      minPrice,
      maxPrice,
      propertyConfiguration,
      sort,
      page = 1,
      limit = 6,
    } = req.query;

    // Build MongoDB query dynamically
    const activeOwnerIds = await User.find({
      isActive: true,
    }).distinct("_id");

    const filter = {
      status: "AVAILABLE",
      owner: { $in: activeOwnerIds },
    };

    // 1. Search by title, city, state and address
    if (search && search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { title: searchRegex },
        { city: searchRegex },
        { state: searchRegex },
        { address: searchRegex },
      ];
    }

    // 2. Filter by property type
    const allowedPropertyTypes = [
      "APARTMENT",
      "HOUSE",
      "VILLA",
      "PLOT",
      "COMMERCIAL",
    ];

    if (propertyType) {
      if (!allowedPropertyTypes.includes(propertyType.toUpperCase())) {
        return res.status(400).json({
          message: "Invalid property type",
        });
      }

      filter.propertyType = propertyType.toUpperCase();
    }

    // 3. Filter by price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter = {};

      if (minPrice !== undefined) {
        const minimum = Number(minPrice);

        if (!Number.isFinite(minimum) || minimum < 0) {
          return res.status(400).json({
            message: "Invalid minimum price",
          });
        }

        priceFilter.$gte = minimum;
      }

      if (maxPrice !== undefined) {
        const maximum = Number(maxPrice);

        if (!Number.isFinite(maximum) || maximum < 0) {
          return res.status(400).json({
            message: "Invalid maximum price",
          });
        }

        priceFilter.$lte = maximum;
      }

      if (
        priceFilter.$gte !== undefined &&
        priceFilter.$lte !== undefined &&
        priceFilter.$gte > priceFilter.$lte
      ) {
        return res.status(400).json({
          message: "Minimum price cannot exceed maximum price",
        });
      }

      filter.price = priceFilter;
    }

    // 4. Filter by property configuration
    const allowedConfigurations = [
      "1 BHK",
      "2 BHK",
      "3 BHK",
      "4 BHK",
      "5+ BHK",
      "Studio",
      "1 RK",
    ];

    if (propertyConfiguration) {
      if (!allowedConfigurations.includes(propertyConfiguration)) {
        return res.status(400).json({
          message: "Invalid property configuration",
        });
      }

      filter.propertyConfiguration = propertyConfiguration;
    }

    // 5. Filter by area range


    // 6. Sorting
    const sortOptions = {
      newest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
    };

    const sortOption = sort || "newest";

    if (!sortOptions[sortOption]) {
      return res.status(400).json({
        message: "Invalid sort option",
      });
    }

    // 6. Pagination
    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const limitNumber = Math.min(50, Math.max(1, parseInt(limit, 10) || 6));

    const total = await Property.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limitNumber));
    const currentPage = Math.min(pageNumber, totalPages);
    const skip = (currentPage - 1) * limitNumber;

    // Fetch filtered properties
    const properties = await Property.find(filter)
      .populate("owner", "name email")
      .sort(sortOptions[sortOption])
      .skip(skip)
      .limit(limitNumber);

    return res.status(200).json({
      data: properties,
      pagination: {
        total,
        page: currentPage,
        limit: limitNumber,
        totalPages,
        hasNextPage: currentPage < totalPages,
        hasPrevPage: currentPage > 1,
      },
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

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    // Check whether the property owner is active.
    const owner = await User.findById(property.owner._id)
      .select("isActive");

    if (!owner || !owner.isActive) {
      return res.status(404).json({
        message: "Property not found",
      });
    }

    return res.status(200).json({
      data: property,
    });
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

    const shouldCheckMatches =
      (updates.price !== undefined &&
        Number(updates.price) !== property.price) ||
      (updates.propertyType !== undefined &&
        updates.propertyType !== property.propertyType) ||
      (updates.status !== undefined &&
        updates.status === "AVAILABLE" &&
        property.status !== "AVAILABLE");

    Object.assign(property, updates);

    await property.save();

    if (shouldCheckMatches && property.status === "AVAILABLE") {
      try {
        await notifyAndEmailMatchingBuyers(property, {
          skipAlreadyNotified: true,
        });
      } catch (notificationError) {
        console.error(
          "Property matching or notification process failed:",
          notificationError.message
        );
      }
    }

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
      return res.status(400).json({ message: "Invalid property ID" });

    const property = await Property.findOne({
      _id: id,
      owner: req.user.id,
    });

    if (!property)
      return res.status(404).json({ message: "Property not found or you are not the owner" });

    if (property.status === "SOLD")
      return res.status(403).json({ message: "Sold properties cannot be deleted" });

    // 1. Delete images from Cloudinary
    for (const image of property.images) {
      const result = await cloudinary.uploader.destroy(image.publicId, {
        resource_type: "image",
      });
      if (result.result !== "ok" && result.result !== "not found") {
        return res.status(502).json({
          message: "Unable to delete all property images. Please retry.",
        });
      }
    }

    // 2. Delete the property and clean up related documents
    await property.deleteOne();
    await Promise.all([
      Favorite.deleteMany({ property: id }),
      Inquiry.deleteMany({ property: id }),
      SiteVisit.deleteMany({ property: id }),
      Offer.deleteMany({ property: id }),
      Notification.deleteMany({ relatedProperty: id }),
      PropertyReport.deleteMany({ property: id }),
    ]);

    return res.status(200).json({ message: "Property deleted successfully" });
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

    return res.status(200).json({data: properties,});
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
