// Thêm cột orders.vat_amount cho CSDL đã có (an toàn khi chạy lại, dùng được trên MySQL 8).
// Đơn cũ giữ vat_amount = 0 vì tổng tiền của chúng chưa gồm VAT.
require("dotenv").config();
const pool = require("../config/database");

const run = async () => {
  const [rows] = await pool.execute(`SELECT COUNT(*) AS n FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'orders' AND column_name = 'vat_amount'`);
  if (Number(rows[0].n) === 0) {
    await pool.execute(`ALTER TABLE orders ADD COLUMN vat_amount DECIMAL(15,2)
      NOT NULL DEFAULT 0 AFTER discount_amount`);
    console.log("Đã thêm cột orders.vat_amount");
  } else {
    console.log("Cột orders.vat_amount đã có, không làm gì");
  }
  await pool.end();
};

run().catch((error) => { console.error(error.message); process.exit(1); });
