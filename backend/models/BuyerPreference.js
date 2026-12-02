const mongoose = require("mongoose");

const buyerPreferenceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    propertyTypes: {
      type: [
        {
          type: String,
          enum: ["APARTMENT", "HOUSE", "VILLA", "PLOT", "COMMERCIAL"],
        },
      ],
      required: true,
      validate: {
        validator: function (value) {
          return value.length > 0;
        },
        message: "Select at least one preferred property type.",
      },
    },

    minPrice: {
      type: Number,
      required: true,
      min: [0, "Minimum budget cannot be negative."],
    },

    maxPrice: {
      type: Number,
      required: true,
      min: [0, "Maximum budget cannot be negative."],
      validate: {
        validator: function (value) {
          return value >= this.minPrice;
        },
        message: "Maximum budget must be greater than or equal to minimum budget.",
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("BuyerPreference", buyerPreferenceSchema);
