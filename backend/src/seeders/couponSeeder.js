// Mã giảm giá mẫu (Giáng sinh). Chạy lại được: cập nhật theo code, không tạo trùng.
// NOEL10/20/50 giảm 10%/20%/50% trên tiền hàng, tính trước VAT 8%.
// Mỗi khách chỉ dùng mỗi mã 1 lần; tổng lượt không giới hạn.
require("dotenv").config();
const pool = require("../config/database");

const COUPONS = [
  ["NOEL10", "Giảm 10% tổng tiền hàng, tính trước VAT", 10],
  ["NOEL20", "Giảm 20% tổng tiền hàng, tính trước VAT", 20],
  ["NOEL50", "Giảm 50% tổng tiền hàng, tính trước VAT", 50]
];

const run = async () => {
  for (const [code, description, percent] of COUPONS) {
    await pool.execute(`INSERT INTO coupons (code, description, discount_type,
      discount_value, max_discount, min_order_amount, usage_limit, usage_per_user,
      start_date, end_date, status)
      VALUES (?, ?, 'PERCENT', ?, NULL, 0, NULL, 1, '2026-12-01 00:00:00',
      '2027-01-31 23:59:59', 'ACTIVE')
      ON DUPLICATE KEY UPDATE description = VALUES(description),
      discount_type = 'PERCENT', discount_value = VALUES(discount_value),
      max_discount = NULL, min_order_amount = 0, usage_limit = NULL,
      usage_per_user = 1, start_date = VALUES(start_date),
      end_date = VALUES(end_date), status = 'ACTIVE'`,
    [code, description, percent.toFixed(2)]);
  }
  const [rows] = await pool.execute("SELECT code, discount_value, status FROM coupons ORDER BY id");
  console.table(rows);
  await pool.end();
};

run().catch((error) => { console.error(error.message); process.exit(1); });
