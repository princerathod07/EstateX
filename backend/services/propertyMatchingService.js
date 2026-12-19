const Property = require("../models/property");
const BuyerPreference = require("../models/BuyerPreference");

const getMatchingBuyers = async (propertyId) => {
  // 1. Find the newly listed property
  const property = await Property.findById(propertyId);
  if (!property || property.status !== "AVAILABLE") {
    return {
      property: null,
      buyers: [],
      buyerUsers: [],
    };
  }

  // 2. Find buyers whose preferences match the property (excluding the owner)
  const matchingPreferences = await BuyerPreference.find({
    user: { $ne: property.owner },
    propertyTypes: property.propertyType,
    minPrice: { $lte: property.price },
    maxPrice: { $gte: property.price },
  }).populate("user", "name email isActive isEmailVerified role");

  // 3. Filter to active, verified user accounts with valid emails
  const buyerUsers = matchingPreferences
    .map((preference) => preference.user)
    .filter(
      (user) =>
        user &&
        user.email &&
        user.isActive !== false &&
        (user.role === "ADMIN" || user.isEmailVerified !== false)
    );

  // 4. Extract matching buyer IDs
  const matchingBuyerIds = buyerUsers.map((user) => user._id);

  return {
    property,
    buyers: matchingBuyerIds,
    buyerUsers,
  };
};

module.exports = {
  getMatchingBuyers,
};
