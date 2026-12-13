const router = require("express").Router();
const categories = require("../controllers/categoryController");
const products = require("../controllers/productController");
const requireAuth = require("../middlewares/requireAuth");
const authorize = require("../middlewares/authorize");
const uploads = require("../controllers/uploadController");
const uploadImage = require("../middlewares/uploadImage");
const { asyncRoute } = require("../utils/catalogHelpers");

router.use(requireAuth, authorize("MANAGER", "ADMIN"));
router.get("/categories", asyncRoute(categories.listManagement));
router.get("/products", asyncRoute(products.listManagement));
router.get("/products/:id", asyncRoute(products.detailManagement));
router.post("/uploads", uploadImage, asyncRoute(uploads.create));

module.exports = router;
