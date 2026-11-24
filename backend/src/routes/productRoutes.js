const router = require("express").Router();
const controller = require("../controllers/productController");
const requireAuth = require("../middlewares/requireAuth");
const authorize = require("../middlewares/authorize");
const { asyncRoute } = require("../utils/catalogHelpers");

// Middleware quản lý gắn theo từng route ghi. Nếu dùng router.use ở đây,
// GET/POST /api/products/:productId/reviews (Buổi 07) sẽ bị chặn 401/403
// trước khi tới purchaseActionRoutes.
const manage = [requireAuth, authorize("MANAGER", "ADMIN")];

router.get("/", asyncRoute(controller.listPublic));
router.get("/:id", asyncRoute(controller.detail));
router.post("/", ...manage, asyncRoute(controller.create));
router.put("/:id", ...manage, asyncRoute(controller.update));
router.patch("/:id/status", ...manage, asyncRoute(controller.changeStatus));
router.delete("/:id", ...manage, asyncRoute(controller.remove));

module.exports = router;
