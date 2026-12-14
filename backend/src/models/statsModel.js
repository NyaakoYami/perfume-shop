// Thống kê cho Admin. Doanh thu = đơn đã thanh toán (PAID) và không bị hủy.
const pool = require("../config/database");

const REVENUE = "o.payment_status = 'PAID' AND o.order_status <> 'CANCELLED'";

const totals = async () => {
  const [[row]] = await pool.execute(`SELECT
    COUNT(*) AS order_count,
    COALESCE(SUM(CASE WHEN ${REVENUE} THEN o.total_amount END), 0) AS revenue,
    COALESCE(SUM(DATE(o.created_at) = CURDATE()), 0) AS today_orders,
    COALESCE(SUM(o.order_status = 'PENDING_CONFIRMATION'), 0) AS pending_confirmation,
    COALESCE(SUM(o.order_status = 'COMPLETED'), 0) AS completed,
    COALESCE(SUM(o.order_status = 'CANCELLED'), 0) AS cancelled
    FROM orders o`);
  const [[customers]] = await pool.execute(`SELECT COUNT(*) AS total
    FROM users u JOIN roles r ON r.id = u.role_id WHERE r.name = 'CUSTOMER'`);
  return { ...row, customer_count: customers.total };
};

const byStatus = async () => {
  const [rows] = await pool.execute(`SELECT order_status AS status,
    COUNT(*) AS total FROM orders GROUP BY order_status ORDER BY total DESC`);
  return rows;
};

const revenueByMonth = async (months) => {
  const [rows] = await pool.execute(`SELECT DATE_FORMAT(o.created_at, '%Y-%m') AS month,
    COUNT(*) AS orders, COALESCE(SUM(o.total_amount), 0) AS revenue
    FROM orders o WHERE ${REVENUE}
    AND o.created_at >= DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL ? MONTH)
    GROUP BY month ORDER BY month`, [String(months - 1)]);
  return rows;
};

const topProducts = async (limit) => {
  const [rows] = await pool.execute(`SELECT oi.product_id, oi.product_name AS name,
    SUM(oi.quantity) AS quantity, SUM(oi.total_price) AS revenue
    FROM order_items oi JOIN orders o ON o.id = oi.order_id
    WHERE ${REVENUE}
    GROUP BY oi.product_id, oi.product_name
    ORDER BY quantity DESC, revenue DESC LIMIT ?`, [String(limit)]);
  return rows;
};

module.exports = { totals, byStatus, revenueByMonth, topProducts };
