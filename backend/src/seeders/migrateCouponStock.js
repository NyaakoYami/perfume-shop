// Thêm cột coupons.initial_usage_limit (tổng lượt ban đầu) cho CSDL đã có.
// An toàn khi chạy lại; mã cũ lấy tổng hiện tại làm tổng ban đầu.
require("dotenv").config();
const pool = require("../config/database");

const run = async () => {
  const [rows] = await pool.execute(`SELECT COUNT(*) AS n FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'coupons' AND column_name = 'initial_usage_limit'`);
  if (Number(rows[0].n) === 0) {
    await pool.execute("ALTER TABLE coupons ADD COLUMN initial_usage_limit INT NULL AFTER usage_limit");
    console.log("Đã thêm cột coupons.initial_usage_limit");
  } else {
    console.log("Cột coupons.initial_usage_limit đã có");
  }
  const [result] = await pool.execute(`UPDATE coupons SET initial_usage_limit = usage_limit
    WHERE initial_usage_limit IS NULL AND usage_limit IS NOT NULL`);
  console.log(`Đã điền tổng ban đầu cho ${result.affectedRows} mã`);
  await pool.end();
};

run().catch((error) => { console.error(error.message); process.exit(1); });
