const router = require("express").Router();
const controller = require("../controllers/categoryController");
const requireAuth = require("../middlewares/requireAuth");
const authorize = require("../middlewares/authorize");
const { asyncRoute } = require("../utils/catalogHelpers");

// Gắn middleware theo từng route ghi (thay cho router.use) để request
// không khớp route nào được chuyển tiếp nguyên vẹn sang router phía sau.
const manage = [requireAuth, authorize("MANAGER", "ADMIN")];

router.get("/", asyncRoute(controller.listPublic));
router.get("/:id", asyncRoute(controller.detail));
router.post("/", ...manage, asyncRoute(controller.create));
router.put("/:id", ...manage, asyncRoute(controller.update));
router.delete("/:id", ...manage, asyncRoute(controller.remove));

module.exports = router;
