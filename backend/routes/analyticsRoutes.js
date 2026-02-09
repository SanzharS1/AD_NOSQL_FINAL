const router = require("express").Router();
const { protect, requireRole } = require("../middleware/auth");
const ctrl = require("../controllers/analyticsController");

router.get("/top-items", protect, requireRole("admin"), ctrl.topItems);
router.get("/revenue-by-day", protect, requireRole("admin"), ctrl.revenueByDay);

module.exports = router;
