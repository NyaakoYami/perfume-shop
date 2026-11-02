const pool = require("../config/database");
const { SORTS } = require("../utils/productQuery");

const escapeLike = (value) => value.replace(/[!%_]/g, (char) => `!${char}`);

const buildWhere = (query) => {
  const conditions = ["p.status = 'ACTIVE'", "c.status = 'ACTIVE'"];
  const params = [];

  if (query.search) {
    const pattern = `%${escapeLike(query.search)}%`;
    conditions.push("(p.name LIKE ? ESCAPE '!' OR p.sku LIKE ? ESCAPE '!')");
    params.push(pattern, pattern);
  }
  if (query.category !== undefined) {
    conditions.push("p.category_id = ?");
    params.push(query.category);
  }
  if (query.brand !== undefined) {
    conditions.push("p.brand_id = ?");
    params.push(query.brand);
  }
  if (query.minPrice !== undefined) {
    conditions.push("p.sale_price >= ?");
    params.push(query.minPrice);
  }
  if (query.maxPrice !== undefined) {
    conditions.push("p.sale_price <= ?");
    params.push(query.maxPrice);
  }
  if (query.inStock !== undefined) {
    conditions.push(
      query.inStock ? "p.stock_quantity > 0" : "p.stock_quantity = 0"
    );
  }
  if (query.onSale !== undefined) {
    conditions.push(
      query.onSale
        ? "p.sale_price < p.original_price"
        : "p.sale_price >= p.original_price"
    );
  }

  return { where: conditions.join(" AND "), params };
};

const search = async (query) => {
  const { where, params } = buildWhere(query);
  const from = `FROM products p
    JOIN categories c ON c.id = p.category_id
    LEFT JOIN brands b ON b.id = p.brand_id`;
  const connection = await pool.getConnection();

  try {
    await connection.query(
      "SET TRANSACTION ISOLATION LEVEL REPEATABLE READ"
    );
    await connection.beginTransaction();

    const [counts] = await connection.execute(
      `SELECT COUNT(*) AS total ${from} WHERE ${where}`,
      params
    );
    const total = Number(counts[0].total);
    const [rows] = await connection.execute(
      `SELECT p.id, p.category_id, c.name AS category_name,
      p.brand_id, b.name AS brand_name, p.sku, p.name, p.slug,
      p.original_price, p.sale_price, p.stock_quantity,
      p.thumbnail, p.status, p.created_at
      ${from} WHERE ${where}
      ORDER BY ${SORTS[query.sort]} LIMIT ? OFFSET ?`,
      [...params, String(query.limit), String(query.offset)]
    );
    await connection.commit();

    const totalPages = Math.ceil(total / query.limit);
    return {
      data: rows,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
        hasNextPage: query.page < totalPages,
        hasPreviousPage: query.page > 1 && query.page <= totalPages
      }
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = { search, buildWhere, escapeLike };
