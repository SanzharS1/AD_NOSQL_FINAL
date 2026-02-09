const Order = require("../models/Order");

// Multi-stage aggregation with business meaning: top sold items
async function topItems(req, res, next) {
  try {
    const pipeline = [
      { $match: { status: { $in: ["PAID", "COOKING", "DELIVERING", "DONE"] } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.menuItemId",
          name: { $first: "$items.nameSnapshot" },
          totalQty: { $sum: "$items.qty" },
          revenue: { $sum: { $multiply: ["$items.qty", "$items.priceSnapshot"] } },
        },
      },
      { $sort: { totalQty: -1 } },
      { $limit: 10 },
    ];

    const result = await Order.aggregate(pipeline);
    res.json({ pipeline, result });
  } catch (e) {
    next(e);
  }
}

// revenue by day
async function revenueByDay(req, res, next) {
  try {
    const pipeline = [
      { $match: { status: { $in: ["PAID", "DONE"] } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          orders: { $sum: 1 },
          revenue: { $sum: "$totalPrice" },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 30 },
    ];

    const result = await Order.aggregate(pipeline);
    res.json({ pipeline, result });
  } catch (e) {
    next(e);
  }
}

module.exports = { topItems, revenueByDay };
