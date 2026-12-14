// Buổi 15: chỉ Admin. Gắn tại /api/admin (trước purchaseActionRoutes ở /api).
const router = require("express").Router();
const requireAuth = require("../middlewares/requireAuth");
const authorize = require("../middlewares/authorize");
const { asyncRoute } = require("../utils/catalogHelpers");
const users = require("../controllers/adminUserController");
const stats = require("../controllers/statsController");

router.use(requireAuth, authorize("ADMIN"));
router.get("/stats", asyncRoute(stats.overview));
router.get("/users", asyncRoute(users.list));
router.get("/users/:id", asyncRoute(users.detail));
router.post("/managers", asyncRoute(users.createManager));
router.patch("/users/:id/role", asyncRoute(users.changeRole));
router.patch("/users/:id/status", asyncRoute(users.changeStatus));

module.exports = router;
