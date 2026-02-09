const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, index: true },
    address: { type: String, default: "" },
    phone: { type: String, default: "" },
    deliveryFee: { type: Number, default: 0, min: 0 },
    isOpen: { type: Boolean, default: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true }
);

restaurantSchema.index({ city: 1, isOpen: 1 });

module.exports = mongoose.model("Restaurant", restaurantSchema);
