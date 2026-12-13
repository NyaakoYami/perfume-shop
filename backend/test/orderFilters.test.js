// Buổi 14 - đọc query lọc đơn hàng của Manager (không cần CSDL).
const test = require("node:test");
const assert = require("node:assert/strict");
const { orderFilters } = require("../src/utils/workflowValidation");
const { buildOrderWhere } = require("../src/models/orderWorkflowModel");

const bad = (query) => assert.throws(() => orderFilters(query),
  (error) => error.statusCode === 400);

test("không có query dùng mặc định trang 1, 10 dòng", () => {
  assert.deepEqual(orderFilters({}), { page: 1, limit: 10, q: null,
    status: null, payment: null, from: null, to: null });
});

test("đọc đủ q, status, payment, from, to", () => {
  const data = orderFilters({ q: "  YP-2026 ", status: "DELIVERED",
    payment: "UNPAID", from: "2026-12-01", to: "2026-12-31", page: "2", limit: "20" });
  assert.deepEqual(data, { page: 2, limit: 20, q: "YP-2026", status: "DELIVERED",
    payment: "UNPAID", from: "2026-12-01", to: "2026-12-31" });
});

test("ô để trống được bỏ qua", () => {
  const data = orderFilters({ q: " ", status: "", payment: "", from: "", to: "" });
  assert.equal(data.q, null);
  assert.equal(data.status, null);
  assert.equal(data.from, null);
});

test("query sai trả 400", () => {
  bad({ sort: "id" });
  bad({ status: "SHIPPED" });
  bad({ payment: "SUCCESS" });
  bad({ from: "2026-02-30" });
  bad({ from: "01/12/2026" });
  bad({ from: "2026-12-31", to: "2026-12-01" });
  bad({ q: "x".repeat(101) });
  bad({ status: ["PAID", "UNPAID"] });
  bad({ limit: "51" });
});

test("điều kiện lọc nằm trong WHERE, mốc ngày tính trọn ngày", () => {
  const { where, params } = buildOrderWhere({ q: "50%_a", status: "SHIPPING",
    payment: "PAID", from: "2026-12-01", to: "2026-12-31" });
  assert.match(where, /^WHERE /);
  assert.match(where, /o\.created_at >= \?/);
  assert.match(where, /o\.created_at < DATE_ADD\(\?, INTERVAL 1 DAY\)/);
  assert.deepEqual(params.slice(0, 4), Array(4).fill("%50!%!_a%"));
  assert.deepEqual(params.slice(4), ["SHIPPING", "PAID", "2026-12-01 00:00:00", "2026-12-31"]);
});

test("không lọc thì không có WHERE", () => {
  assert.deepEqual(buildOrderWhere({ q: null, status: null, payment: null,
    from: null, to: null }), { where: "", params: [] });
});
