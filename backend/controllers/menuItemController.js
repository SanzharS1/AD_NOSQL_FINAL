const MenuItem = require("../models/MenuItem");

async function createMenuItem(req, res, next) {
  try {
    const doc = await MenuItem.create(req.body);
    res.status(201).json(doc);
  } catch (e) {
    next(e);
  }
}

async function listMenuItems(req, res, next) {
  try {
    const {
      restaurantId,
      search,
      minPrice,
      maxPrice,
      isAvailable,
      sort = "priceAsc",
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};
    if (restaurantId) filter.restaurantId = restaurantId;
    if (isAvailable !== undefined) filter.isAvailable = isAvailable === "true";
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
    }
    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    const sortMap = {
      priceAsc: { price: 1 },
      priceDesc: { price: -1 },
      newest: { createdAt: -1 },
    };

    const p = Math.max(1, Number(page));
    const l = Math.min(50, Math.max(1, Number(limit)));

    const docs = await MenuItem.find(filter)
      .select("restaurantId name category price isAvailable tags createdAt")
      .sort(sortMap[sort] || sortMap.priceAsc)
      .skip((p - 1) * l)
      .limit(l);

    const total = await MenuItem.countDocuments(filter);

    res.json({ page: p, limit: l, total, items: docs });
  } catch (e) {
    next(e);
  }
}

async function getMenuItem(req, res, next) {
  try {
    const doc = await MenuItem.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

async function updateMenuItem(req, res, next) {
  try {
    const doc = await MenuItem.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

async function deleteMenuItem(req, res, next) {
  try {
    const doc = await MenuItem.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted" });
  } catch (e) {
    next(e);
  }
}

async function removeTag(req, res, next) {
  try {
    const { tag } = req.body;
    if (!tag) return res.status(400).json({ message: "tag is required" });

    const doc = await MenuItem.findByIdAndUpdate(
      req.params.id,
      { $pull: { tags: tag } },
      { new: true }
    );
    if (!doc) return res.status(404).json({ message: "Not found" });

    res.json(doc);
  } catch (e) {
    next(e);
  }
}

module.exports = {
  createMenuItem,
  listMenuItems,
  getMenuItem,
  updateMenuItem,
  deleteMenuItem,
  removeTag,
};
