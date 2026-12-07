const router = require("express").Router();
const requireAuth = require("../middlewares/requireAuth");
const authorize = require("../middlewares/authorize");
const { asyncRoute } = require("../utils/catalogHelpers");
const orders = require("../controllers/orderWorkflowController");
const payments = require("../controllers/paymentController");
const reviews = require("../controllers/reviewController");

// Gắn guard Customer theo từng route để URL /api/... không khớp vẫn nhận 404
// thay vì 401 từ router.use ở router gắn tại /api.
const customer = [requireAuth, authorize("CUSTOMER")];

router.get("/products/:productId/reviews", asyncRoute(reviews.list));
router.patch("/orders/:id/cancel", ...customer, asyncRoute(orders.cancel));
router.get("/orders/:id/payments", ...customer, asyncRoute(payments.list));
router.post("/orders/:id/payments", ...customer, asyncRoute(payments.create));
router.get("/reviews/my-reviews", ...customer, asyncRoute(reviews.mine));
router.post("/products/:productId/reviews", ...customer, asyncRoute(reviews.create));
router.put("/reviews/:id", ...customer, asyncRoute(reviews.edit));
router.delete("/reviews/:id", ...customer, asyncRoute(reviews.remove));

module.exports = router;
