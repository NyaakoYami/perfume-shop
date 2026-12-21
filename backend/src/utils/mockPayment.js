// Thanh toán mô phỏng chỉ chạy khi bật cờ và không ở production.
const enabled = () => process.env.NODE_ENV !== "production" &&
  process.env.ENABLE_MOCK_PAYMENT === "true";

module.exports = { enabled };
