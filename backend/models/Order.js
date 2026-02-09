const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem", required: true },
    nameSnapshot: { type: String, required: true },
    priceSnapshot: { type: Number, required: true },
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: true }
);

const statusSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true, index: true },
    items: { type: [orderItemSchema], default: [] }, // embedded
    status: { type: String, enum: ["NEW", "PAID", "COOKING", "DELIVERING", "DONE", "CANCELED"], default: "NEW", index: true },
    statusHistory: { type: [statusSchema], default: [] }, // embedded
    totalPrice: { type: Number, required: true, min: 0, index: true },
    deliveryAddress: { type: String, default: "" },
  },
  { timestamps: true }
);

// optimization: userId + createdAt used in "my orders"
orderSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);
