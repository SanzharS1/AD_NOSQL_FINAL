const mongoose = require("mongoose");
const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const Restaurant = require("../models/Restaurant"); // ✅ NEW

async function createOrder(req, res, next) {
  try {
    const { restaurantId, items, deliveryAddress } = req.body;

    if (!restaurantId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Invalid order payload" });
    }

    // ✅ NEW: block ordering from closed restaurant (only affects createOrder)
    const restaurant = await Restaurant.findById(restaurantId).select("isOpen name");
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });

    if (!restaurant.isOpen) {
      return res.status(400).json({ message: "Restaurant is closed. You cannot create an order." });
    }

    // Fetch menu items and build snapshot
    const ids = items.map((x) => x.menuItemId);
    const menuDocs = await MenuItem.find({ _id: { $in: ids }, isAvailable: true });

    const map = new Map(menuDocs.map((d) => [String(d._id), d]));

    const embeddedItems = [];
    let total = 0;

    for (const it of items) {
      const doc = map.get(String(it.menuItemId));
      if (!doc) return res.status(400).json({ message: `Menu item not available: ${it.menuItemId}` });

      const qty = Math.max(1, Number(it.qty || 1));
      embeddedItems.push({
        menuItemId: doc._id,
        nameSnapshot: doc.name,
        priceSnapshot: doc.price,
        qty,
      });
      total += doc.price * qty;
    }

    const order = await Order.create({
      userId: req.user._id,
      restaurantId,
      items: embeddedItems,
      status: "NEW",
      statusHistory: [{ status: "NEW", at: new Date() }],
      totalPrice: total,
      deliveryAddress: deliveryAddress || "",
    });

    res.status(201).json(order);
  } catch (e) {
    next(e);
  }
}

async function myOrders(req, res, next) {
  try {
    const docs = await Order.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(docs);
  } catch (e) {
    next(e);
  }
}

async function getOrder(req, res, next) {
  try {
    const doc = await Order.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Not found" });

    // user can view only own order
    if (req.user.role !== "admin" && String(doc.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    res.json(doc);
  } catch (e) {
    next(e);
  }
}

// Advanced update: $set + $push (history)
async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.body;
    const allowed = ["NEW", "PAID", "COOKING", "DELIVERING", "DONE", "CANCELED"];
    if (!allowed.includes(status)) return res.status(400).json({ message: "Invalid status" });

    const doc = await Order.findByIdAndUpdate(
      req.params.id,
      {
        $set: { status },
        $push: { statusHistory: { status, at: new Date() } },
      },
      { new: true }
    );

    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

// Positional operator: update qty of a specific embedded item
async function updateOrderItemQty(req, res, next) {
  try {
    const { qty } = req.body;
    const q = Math.max(1, Number(qty || 1));

    const orderId = req.params.id;
    const itemId = req.params.itemId;

    const doc = await Order.findOneAndUpdate(
      { _id: orderId, "items._id": itemId },
      { $set: { "items.$.qty": q } }, // positional $
      { new: true }
    );

    if (!doc) return res.status(404).json({ message: "Order/item not found" });

    // recalc total with aggregation-like logic in code
    let total = 0;
    for (const it of doc.items) total += it.priceSnapshot * it.qty;
    doc.totalPrice = total;
    await doc.save();

    res.json(doc);
  } catch (e) {
    next(e);
  }
}

// Advanced delete/update: cancel only if not done
async function cancelMyOrder(req, res, next) {
  try {
    const doc = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    if (!doc) return res.status(404).json({ message: "Not found" });

    if (["DONE", "DELIVERING"].includes(doc.status)) {
      return res.status(400).json({ message: "Cannot cancel at this stage" });
    }

    doc.status = "CANCELED";
    doc.statusHistory.push({ status: "CANCELED", at: new Date() });
    await doc.save();

    res.json(doc);
  } catch (e) {
    next(e);
  }
}

async function adminDeleteOrder(req, res, next) {
  try {
    const doc = await Order.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted" });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  createOrder,
  myOrders,
  getOrder,
  updateOrderStatus,
  updateOrderItemQty,
  cancelMyOrder,
  adminDeleteOrder,
};
