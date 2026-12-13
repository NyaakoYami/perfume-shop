const express = require("express");
const cors = require("cors");
require("dotenv").config();
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const managementRoutes = require("./routes/managementRoutes");
const brandRoutes = require("./routes/brandRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const checkoutRoutes = require("./routes/checkoutRoutes");
const orderWorkflowRoutes = require("./routes/orderWorkflowRoutes");
const purchaseActionRoutes = require("./routes/purchaseActionRoutes");
const adminUserRoutes = require("./routes/adminUserRoutes");
const errorHandler = require("./middlewares/errorHandler");
const { uploadRoot } = require("./services/uploadService");

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());
// Buổi 13: ảnh Manager tải lên (chỉ tệp .webp do máy chủ tạo).
app.use("/uploads", express.static(uploadRoot(), {
  index: false, dotfiles: "deny", maxAge: "7d",
  setHeaders: (res) => res.set("X-Content-Type-Options", "nosniff")
}));

app.get("/", (req, res) => {
  res.json({ message: "Yami Perfume API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/management", managementRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/checkout", checkoutRoutes);
app.use("/api/management", orderWorkflowRoutes);
app.use("/api/admin", adminUserRoutes);
app.use("/api", purchaseActionRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Không tìm thấy API" });
});

app.use(errorHandler);

module.exports = app;
