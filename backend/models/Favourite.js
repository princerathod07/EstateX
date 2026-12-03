const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate favourites for the same user and property.
favoriteSchema.index(
  { user: 1, property: 1 },
  { unique: true }
);

module.exports =
  mongoose.models.Favorite ||
  mongoose.model("Favorite", favoriteSchema);