const router = require("express").Router();
const ctrl = require("../controllers/menuItemController");
const { protect, requireRole } = require("../middleware/auth");

router.get("/", ctrl.listMenuItems);
router.get("/:id", ctrl.getMenuItem);

router.post("/", protect, requireRole("admin"), ctrl.createMenuItem);
router.patch("/:id", protect, requireRole("admin"), ctrl.updateMenuItem);

router.patch("/:id/remove-tag", protect, requireRole("admin"), ctrl.removeTag);
router.delete("/:id", protect, requireRole("admin"), ctrl.deleteMenuItem);

module.exports = router;
