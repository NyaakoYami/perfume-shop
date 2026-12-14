const router = require("express").Router();
const requireAuth = require("../middlewares/requireAuth");
const authorize = require("../middlewares/authorize");
const { asyncRoute } = require("../utils/catalogHelpers");
const { options } = require("../controllers/checkoutController");
const coupons = require("../controllers/couponController");

router.use(requireAuth, authorize("CUSTOMER"));
router.get("/options", asyncRoute(options));
router.get("/coupons", asyncRoute(coupons.available));
router.post("/coupon-preview", asyncRoute(coupons.preview));

module.exports = router;
