const Property = require("../models/property");
const BuyerPreference = require("../models/BuyerPreference");

const getMatchingBuyers = async (propertyId) => {
  // 1. Find the newly listed property
  const property = await Property.findById(propertyId);

  if (!property || property.status !== "AVAILABLE") {
    return {
      property: null,
      buyers: [],
    };
  }

  // 2. Find buyers whose preferences match the property
  const matchingPreferences = await BuyerPreference.find({
    propertyTypes: property.propertyType,
    minPrice: { $lte: property.price },
    maxPrice: { $gte: property.price },
  }).select("user");

  // 3. Extract matching buyer IDs
  const matchingBuyerIds = matchingPreferences.map(
    (preference) => preference.user
  );

  return {
    property,
    buyers: matchingBuyerIds,
  };
};

module.exports = {
  getMatchingBuyers,
};
