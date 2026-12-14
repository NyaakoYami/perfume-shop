const { escapeLike } = require("../utils/sqlLike");

const lock = async (db, id) => {
  const [rows] = await db.execute(`SELECT o.*, pm.code AS payment_method
    FROM orders o JOIN payment_methods pm ON pm.id = o.payment_method_id
    WHERE o.id = ? FOR UPDATE`, [id]);
  return rows[0];
};

// Buổi 14: lọc nằm trong WHERE nên LIMIT áp lên kết quả đã lọc.
// "to" tính đến hết ngày: created_at < (to + 1 ngày).
const buildOrderWhere = ({ q, status, payment, from, to }) => {
  const conditions = [];
  const params = [];
  if (q) {
    const pattern = `%${escapeLike(q)}%`;
    conditions.push(`(o.order_code LIKE ? ESCAPE '!' OR o.recipient_name LIKE ? ESCAPE '!'
      OR o.recipient_phone LIKE ? ESCAPE '!' OR u.email LIKE ? ESCAPE '!')`);
    params.push(pattern, pattern, pattern, pattern);
  }
  if (status) { conditions.push("o.order_status = ?"); params.push(status); }
  if (payment) { conditions.push("o.payment_status = ?"); params.push(payment); }
  if (from) { conditions.push("o.created_at >= ?"); params.push(`${from} 00:00:00`); }
  if (to) { conditions.push("o.created_at < DATE_ADD(?, INTERVAL 1 DAY)"); params.push(to); }
  return { where: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "", params };
};

const list = async (db, filters) => {
  const { page, limit } = filters;
  const { where, params } = buildOrderWhere(filters);
  const [rows] = await db.execute(`SELECT o.id, o.order_code, o.user_id,
    u.email AS customer_email, o.recipient_name, o.recipient_phone,
    o.total_amount, o.order_status, o.payment_status,
    pm.code AS payment_method, o.created_at
    FROM orders o JOIN users u ON u.id = o.user_id
    JOIN payment_methods pm ON pm.id = o.payment_method_id
    ${where} ORDER BY o.id DESC LIMIT ? OFFSET ?`,
  [...params, String(limit + 1), String((page - 1) * limit)]);
  return { items: rows.slice(0, limit),
    pagination: { page, limit, has_next: rows.length > limit } };
};

const detail = async (db, id) => {
  const [rows] = await db.execute(`SELECT o.*, pm.code AS payment_method,
    (SELECT code FROM coupons WHERE id = o.coupon_id) AS coupon_code
    FROM orders o JOIN payment_methods pm ON pm.id = o.payment_method_id
    WHERE o.id = ?`, [id]);
  if (!rows[0]) return null;

  const [items] = await db.execute(`SELECT * FROM order_items
    WHERE order_id = ? ORDER BY id`, [id]);
  const [history] = await db.execute(`SELECT * FROM order_status_histories
    WHERE order_id = ? ORDER BY id`, [id]);
  return { ...rows[0], items, history };
};

const change = async (db, id, status, reason = null) => {
  await db.execute(`UPDATE orders SET order_status = ?,
    cancel_reason = COALESCE(?, cancel_reason) WHERE id = ?`,
  [status, reason, id]);
};

const history = async (db, order, next, userId, note) => {
  await db.execute(`INSERT INTO order_status_histories
    (order_id, old_status, new_status, changed_by, note)
    VALUES (?, ?, ?, ?, ?)`, [order.id, order.order_status, next, userId, note]);
};

const items = async (db, id) => {
  const [rows] = await db.execute(`SELECT product_id, quantity
    FROM order_items WHERE order_id = ? ORDER BY product_id`, [id]);
  return rows;
};

const restore = async (db, productId, quantity) => {
  const [rows] = await db.execute(`SELECT stock_quantity FROM products
    WHERE id = ? FOR UPDATE`, [productId]);
  if (!rows[0] || rows[0].stock_quantity > 2147483647 - quantity) {
    const error = new Error("Kho không thể nhận số lượng hoàn");
    error.statusCode = 409;
    throw error;
  }
  await db.execute(`UPDATE products SET stock_quantity = stock_quantity + ?
    WHERE id = ?`, [quantity, productId]);
};

const cancelAttempts = async (db, id) => {
  await db.execute(`UPDATE payments SET status = 'CANCELLED'
    WHERE order_id = ? AND status = 'PENDING'`, [id]);
};

// Sửa đơn (Manager): đọc, đổi, xóa dòng hàng và cập nhật tổng tiền.
const itemRows = async (db, id) => {
  const [rows] = await db.execute(`SELECT id, product_id, product_name,
    unit_price, quantity FROM order_items WHERE order_id = ? ORDER BY id`, [id]);
  return rows;
};

const setItem = async (db, itemId, quantity, total) => {
  await db.execute("UPDATE order_items SET quantity = ?, total_price = ? WHERE id = ?",
    [quantity, total, itemId]);
};

const removeItem = async (db, itemId) => {
  await db.execute("DELETE FROM order_items WHERE id = ?", [itemId]);
};

const take = async (db, productId, quantity) => {
  const [result] = await db.execute(`UPDATE products SET stock_quantity = stock_quantity - ?
    WHERE id = ? AND stock_quantity >= ?`, [quantity, productId, quantity]);
  if (result.affectedRows !== 1) {
    const error = new Error("Không đủ tồn kho");
    error.statusCode = 409;
    throw error;
  }
};

const setTotals = async (db, id, totals) => {
  await db.execute(`UPDATE orders SET subtotal = ?, discount_amount = ?,
    vat_amount = ?, total_amount = ?, coupon_id = ? WHERE id = ?`,
  [totals.subtotal, totals.discount_amount, totals.vat_amount,
    totals.total_amount, totals.coupon_id, id]);
};

module.exports = { lock, list, buildOrderWhere, detail, change, history,
  items, restore, cancelAttempts, itemRows, setItem, removeItem, take, setTotals };
