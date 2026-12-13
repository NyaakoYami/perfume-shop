// Buổi 15: truy vấn người dùng cho Admin. Không bao giờ chọn password_hash.
const pool = require("../config/database");
const { escapeLike } = require("../utils/sqlLike");

const columns = `u.id, u.full_name, u.email, u.phone, u.avatar, u.status,
  r.name AS role, u.created_at, u.updated_at`;

const list = async ({ page, limit, q, role, status }) => {
  const conditions = [];
  const params = [];
  if (q) {
    const pattern = `%${escapeLike(q)}%`;
    conditions.push(`(u.full_name LIKE ? ESCAPE '!' OR u.email LIKE ? ESCAPE '!'
      OR u.phone LIKE ? ESCAPE '!')`);
    params.push(pattern, pattern, pattern);
  }
  if (role) { conditions.push("r.name = ?"); params.push(role); }
  if (status) { conditions.push("u.status = ?"); params.push(status); }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const [rows] = await pool.execute(`SELECT ${columns}
    FROM users u JOIN roles r ON r.id = u.role_id
    ${where} ORDER BY u.id DESC LIMIT ? OFFSET ?`,
  [...params, String(limit + 1), String((page - 1) * limit)]);
  return { items: rows.slice(0, limit),
    pagination: { page, limit, has_next: rows.length > limit } };
};

const find = async (id, db = pool) => {
  const [rows] = await db.execute(`SELECT ${columns},
    (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS order_count
    FROM users u JOIN roles r ON r.id = u.role_id WHERE u.id = ?`, [id]);
  return rows[0];
};

const lockUser = async (db, id) => {
  const [rows] = await db.execute(`SELECT u.id, u.status, r.name AS role
    FROM users u JOIN roles r ON r.id = u.role_id
    WHERE u.id = ? FOR UPDATE`, [id]);
  return rows[0];
};

// Khóa chung: mọi thao tác đổi vai trò/trạng thái đều khóa dòng ADMIN của bảng
// roles trước, nên hai Admin thao tác cùng lúc sẽ chạy lần lượt.
const lockAdminRole = async (db) => {
  const [rows] = await db.execute(
    "SELECT id FROM roles WHERE name = 'ADMIN' FOR UPDATE");
  if (!rows[0]) throw new Error("Missing ADMIN role");
};

const roleId = async (db, name) => {
  const [rows] = await db.execute("SELECT id FROM roles WHERE name = ?", [name]);
  if (!rows[0]) throw new Error(`Missing ${name} role`);
  return rows[0].id;
};

const countOtherActiveAdmins = async (db, excludeId) => {
  const [rows] = await db.execute(`SELECT COUNT(*) AS total
    FROM users u JOIN roles r ON r.id = u.role_id
    WHERE r.name = 'ADMIN' AND u.status = 'ACTIVE' AND u.id <> ?`, [excludeId]);
  return Number(rows[0].total);
};

const insertManager = async (data, hash) => {
  const id = await roleId(pool, "MANAGER");
  const [result] = await pool.execute(`INSERT INTO users
    (role_id, full_name, email, phone, password_hash, status)
    VALUES (?, ?, ?, ?, ?, 'ACTIVE')`,
  [id, data.full_name, data.email, data.phone, hash]);
  return result.insertId;
};

const update = async (db, id, { role, status }) => {
  if (role) {
    await db.execute("UPDATE users SET role_id = ? WHERE id = ?",
      [await roleId(db, role), id]);
  }
  if (status) {
    await db.execute("UPDATE users SET status = ? WHERE id = ?", [status, id]);
  }
};

module.exports = { list, find, lockUser, lockAdminRole, countOtherActiveAdmins,
  insertManager, update };
