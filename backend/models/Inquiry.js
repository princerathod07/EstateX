
const mongoose = require("mongoose");

const inquirySchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },

    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: ["PENDING", "CONTACTED", "CLOSED"],
      default: "PENDING",
    },
  },
  { timestamps: true }
);

// One inquiry per buyer for each property.
inquirySchema.index(
  { buyer: 1, property: 1 },
  { unique: true }
);

// Useful for buyer and owner inquiry lists.
inquirySchema.index({ owner: 1, createdAt: -1 });
inquirySchema.index({ buyer: 1, createdAt: -1 });

module.exports =
  mongoose.models.Inquiry ||
  mongoose.model("Inquiry", inquirySchema);
