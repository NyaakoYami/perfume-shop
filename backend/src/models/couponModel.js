const pool = require("../config/database");

const COLUMNS = `c.id, c.code, c.description, c.discount_type, c.discount_value,
  c.max_discount, c.min_order_amount, c.usage_limit, c.initial_usage_limit, c.usage_per_user,
  c.start_date, c.end_date, c.status`;

// Thời gian hiệu lực so với giờ của ứng dụng (cùng múi giờ với cách ứng dụng ghi/đọc DATETIME).
const WINDOW = "(c.start_date <= ? AND c.end_date >= ?)";

const USED = "(SELECT COUNT(*) FROM coupon_usages cu WHERE cu.coupon_id = c.id)";

// Manager: mọi mã, kèm số lượt đã dùng.
const list = async (page, limit) => {
  const now = new Date();
  const [rows] = await pool.execute(`SELECT ${COLUMNS}, ${USED} AS used_count,
    ${WINDOW} AS in_window
    FROM coupons c ORDER BY c.id DESC LIMIT ? OFFSET ?`,
  [now, now, String(limit + 1), String((page - 1) * limit)]);
  const items = rows.slice(0, limit).map((row) => ({ ...row,
    remaining: row.usage_limit === null ? null
      : Math.max(row.usage_limit - Number(row.used_count), 0) }));
  return { items,
    pagination: { page, limit, has_next: rows.length > limit } };
};

// Khách: mã đang chạy và còn lượt chung; used_by_user cho biết khách này đã dùng mấy lần.
const available = async (userId) => {
  const now = new Date();
  const [rows] = await pool.execute(`SELECT c.code, c.description, c.discount_type,
    c.discount_value, c.max_discount, c.min_order_amount, c.end_date,
    c.usage_per_user, (SELECT COUNT(*) FROM coupon_usages cu
      WHERE cu.coupon_id = c.id AND cu.user_id = ?) AS used_by_user
    FROM coupons c WHERE c.status = 'ACTIVE' AND ${WINDOW}
    AND (c.usage_limit IS NULL OR ${USED} < c.usage_limit)
    ORDER BY c.end_date, c.id`, [userId, now, now]);
  return rows.map((row) => ({ ...row, used_by_user: Number(row.used_by_user),
    can_use: Number(row.used_by_user) < row.usage_per_user }));
};

const lockByCode = async (db, code) => {
  const now = new Date();
  const [rows] = await db.execute(`SELECT ${COLUMNS}, ${WINDOW} AS in_window
    FROM coupons c WHERE c.code = ? FOR UPDATE`, [now, now, code]);
  return rows[0];
};

const lockById = async (db, id) => {
  const now = new Date();
  const [rows] = await db.execute(`SELECT ${COLUMNS}, ${WINDOW} AS in_window
    FROM coupons c WHERE c.id = ? FOR UPDATE`, [now, now, id]);
  return rows[0];
};

// Số lượt đã dùng; excludeOrderId để tính lại khi sửa đơn đang giữ mã.
const used = async (db, couponId, userId, excludeOrderId = 0) => {
  const [rows] = await db.execute(`SELECT COUNT(*) AS total,
    COALESCE(SUM(user_id = ?), 0) AS by_user FROM coupon_usages
    WHERE coupon_id = ? AND order_id <> ?`, [userId, couponId, excludeOrderId]);
  return { total: Number(rows[0].total), byUser: Number(rows[0].by_user) };
};

const insert = async (db, body) => {
  const [result] = await db.execute(`INSERT INTO coupons (code, description,
    discount_type, discount_value, max_discount, min_order_amount, usage_limit,
    initial_usage_limit, usage_per_user, start_date, end_date, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  [body.code, body.description, body.discount_type, body.discount_value,
    body.max_discount, body.min_order_amount, body.usage_limit, body.usage_limit,
    body.usage_per_user, body.start_date, body.end_date, body.status]);
  return result.insertId;
};

const update = async (db, id, body) => {
  await db.execute(`UPDATE coupons SET description = ?, discount_type = ?,
    discount_value = ?, max_discount = ?, min_order_amount = ?, usage_limit = ?,
    initial_usage_limit = ?, usage_per_user = ?, start_date = ?, end_date = ?, status = ? WHERE id = ?`,
  [body.description, body.discount_type, body.discount_value, body.max_discount,
    body.min_order_amount, body.usage_limit, body.usage_limit, body.usage_per_user,
    body.start_date, body.end_date, body.status, id]);
};

const setUsage = async (db, couponId, userId, orderId, amount) => {
  await db.execute(`INSERT INTO coupon_usages
    (coupon_id, user_id, order_id, discount_amount, used_at)
    VALUES (?, ?, ?, ?, NOW())
    ON DUPLICATE KEY UPDATE coupon_id = VALUES(coupon_id),
    discount_amount = VALUES(discount_amount), used_at = NOW()`,
  [couponId, userId, orderId, amount]);
};

const clearUsage = async (db, orderId) => {
  await db.execute("DELETE FROM coupon_usages WHERE order_id = ?", [orderId]);
};

// Chỉnh nhanh: số lượt còn lại (đổi usage_limit) và/hoặc trạng thái.
const adjust = async (db, id, { usage_limit: limit, status }) => {
  await db.execute(`UPDATE coupons SET usage_limit = COALESCE(?, usage_limit),
    status = COALESCE(?, status) WHERE id = ?`, [limit ?? null, status ?? null, id]);
};

module.exports = { adjust, list, available, lockByCode, lockById, used, insert, update,
  setUsage, clearUsage };
