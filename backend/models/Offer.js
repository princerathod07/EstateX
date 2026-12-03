const mongoose = require("mongoose");

const offerHistorySchema = new mongoose.Schema({
  action: {
    type: String,
    enum: [
      "SUBMITTED",
      "ACCEPTED",
      "REJECTED",
      "COUNTERED",
      "COUNTER_ACCEPTED",
      "COUNTER_REJECTED",
    ],
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const offerSchema = new mongoose.Schema(
  {
    inquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Inquiry",
      required: true,
      unique: true,
    },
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
    currentAmount: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: ["PENDING", "COUNTERED", "ACCEPTED", "REJECTED"],
      default: "PENDING",
    },
    history: {
      type: [offerHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

offerSchema.index({ buyer: 1, createdAt: -1 });
offerSchema.index({ owner: 1, createdAt: -1 });

module.exports =
  mongoose.models.Offer ||
  mongoose.model("Offer", offerSchema);