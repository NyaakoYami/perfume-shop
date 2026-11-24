const router = require("express").Router();
const requireAuth = require("../middlewares/requireAuth");
const { getMe, updateMe } = require("../controllers/userController");

// Route /role-check chỉ dùng để kiểm thử ở Buổi 03 và đã được xóa theo yêu cầu.
router.use(requireAuth);
router.get("/me", getMe);
router.put("/me", updateMe);

module.exports = router;
