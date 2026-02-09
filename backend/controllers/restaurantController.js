const Restaurant = require("../models/Restaurant");

async function createRestaurant(req, res, next) {
  try {
    const { name, city, address, isOpen, phone, deliveryFee } = req.body;
    const doc = await Restaurant.create({
      name,
      city,
      address: address || "",
      phone: phone || "",
      deliveryFee: deliveryFee === undefined ? 0 : Number(deliveryFee),
      isOpen: isOpen !== undefined ? Boolean(isOpen) : true,
      createdBy: req.user._id,
    });
    res.status(201).json(doc);
  } catch (e) {
    next(e);
  }
}

async function listRestaurants(req, res, next) {
  try {
    const { city, isOpen } = req.query;
    const filter = {};
    if (city) filter.city = city;
    if (isOpen !== undefined) filter.isOpen = isOpen === "true";

    const docs = await Restaurant.find(filter).sort({ createdAt: -1 });
    res.json(docs);
  } catch (e) {
    next(e);
  }
}

async function getRestaurant(req, res, next) {
  try {
    const doc = await Restaurant.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

async function updateRestaurant(req, res, next) {
  try {
    const doc = await Restaurant.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

async function deleteRestaurant(req, res, next) {
  try {
    const doc = await Restaurant.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Deleted" });
  } catch (e) {
    next(e);
  }
}

async function incDeliveryFee(req, res, next) {
  try {
    const { amount } = req.body;
    const inc = Number(amount);
    if (Number.isNaN(inc)) return res.status(400).json({ message: "amount must be number" });

    const doc = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { $inc: { deliveryFee: inc } },
      { new: true }
    );
    if (!doc) return res.status(404).json({ message: "Not found" });
    res.json(doc);
  } catch (e) {
    next(e);
  }
}

module.exports = {
  createRestaurant,
  listRestaurants,
  getRestaurant,
  updateRestaurant,
  deleteRestaurant,
  incDeliveryFee,
};
