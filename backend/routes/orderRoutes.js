const router = require("express").Router();
const ctrl = require("../controllers/orderController");
const { protect, requireRole } = require("../middleware/auth");

router.post("/", protect, ctrl.createOrder);
router.get("/my", protect, ctrl.myOrders);
router.get("/:id", protect, ctrl.getOrder);

router.patch("/:id/cancel", protect, ctrl.cancelMyOrder);

router.patch("/:id/status", protect, requireRole("admin"), ctrl.updateOrderStatus);
router.patch("/:id/items/:itemId", protect, requireRole("admin"), ctrl.updateOrderItemQty);
router.delete("/:id", protect, requireRole("admin"), ctrl.adminDeleteOrder);

module.exports = router;
