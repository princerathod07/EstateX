const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Property title is required"],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "Property description is required"],
      trim: true,
      minlength: 20,
    },

    propertyType: {
      type: String,
      required: [true, "Property type is required"],
      enum: ["APARTMENT", "HOUSE", "VILLA", "PLOT", "COMMERCIAL"],
    },

    price: {
      type: Number,
      required: [true, "Property price is required"],
      min: [1, "Price must be greater than zero"],
    },

    address: {
      type: String,
      required: [true, "Property address is required"],
      trim: true,
    },

    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
    },

    state: {
      type: String,
      required: [true, "State is required"],
      trim: true,
    },

    propertyConfiguration: {
      type: String,
      enum: [
        "1 BHK",
        "2 BHK",
        "3 BHK",
        "4 BHK",
        "5+ BHK",
        "Studio",
        "1 RK",
        "Not Applicable",
      ],
      default: "Not Applicable",
      required: true,
    },

    area: {
      type: Number,
      required: [true, "Property area is required"],
      min: [1, "Area must be greater than zero"],
    },

    areaUnit: {
      type: String,
      enum: ["SQ_FT", "SQ_M"],
      default: "SQ_FT",
    },

    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [
        {
          url: {
            type: String,
            required: true,
          },
          publicId: {
            type: String,
            required: true,
          },
        },
      ],
      default: [],
    },

    status: {
      type: String,
      enum: ["AVAILABLE", "SOLD"],
      default: "AVAILABLE",
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

propertySchema.index({ owner: 1 });
propertySchema.index({ city: 1, status: 1 });

const Property = mongoose.model("Property", propertySchema);

module.exports = Property;
