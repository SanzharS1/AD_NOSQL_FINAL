const mongoose = require("mongoose");

const menuItemSchema = new mongoose.Schema(
  {
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true, index: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, default: "General", index: true },
    price: { type: Number, required: true, min: 0, index: true },
    isAvailable: { type: Boolean, default: true, index: true },
    tags: { type: [String], default: [], index: true },
  },
  { timestamps: true }
);

// compound index for filtering/sorting
menuItemSchema.index({ restaurantId: 1, isAvailable: 1, price: 1 });

module.exports = mongoose.model("MenuItem", menuItemSchema);
