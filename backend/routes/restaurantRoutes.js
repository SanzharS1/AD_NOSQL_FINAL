const router = require("express").Router();
const ctrl = require("../controllers/restaurantController");
const { protect, requireRole } = require("../middleware/auth");

router.get("/", ctrl.listRestaurants);
router.get("/:id", ctrl.getRestaurant);

router.post("/", protect, requireRole("admin"), ctrl.createRestaurant);
router.patch("/:id", protect, requireRole("admin"), ctrl.updateRestaurant);

router.patch("/:id/inc-fee", protect, requireRole("admin"), ctrl.incDeliveryFee);
router.delete("/:id", protect, requireRole("admin"), ctrl.deleteRestaurant);

module.exports = router;
