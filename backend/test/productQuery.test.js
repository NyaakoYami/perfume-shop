const test = require("node:test");
const assert = require("node:assert/strict");
const { parseProductQuery } = require("../src/utils/productQuery");
const { buildWhere } = require("../src/models/productSearchModel");

const rejects = (query) => assert.throws(() => parseProductQuery(query),
  (error) => error.statusCode === 400);

test("mặc định page=1, limit=12, sort=newest", () => {
  const q = parseProductQuery({});
  assert.equal(q.page, 1);
  assert.equal(q.limit, 12);
  assert.equal(q.offset, 0);
  assert.equal(q.sort, "newest");
});

test("tính offset từ page và limit", () => {
  const q = parseProductQuery({ page: "3", limit: "5" });
  assert.equal(q.offset, 10);
});

test("từ chối page/limit sai", () => {
  ["0", "-1", "1.5", "abc", ""].forEach((page) => rejects({ page }));
  ["0", "101", ""].forEach((limit) => rejects({ limit }));
});

test("từ chối tham số lạ, lặp và sort ngoài danh sách", () => {
  rejects({ status: "INACTIVE" });
  rejects({ offset: "100" });
  rejects({ brand: ["1", "2"] });
  rejects({ sort: "toString" });
  rejects({ sort: "price_asc; DROP TABLE products" });
});

test("kiểm tra giá và khoảng giá", () => {
  rejects({ minPrice: "100", maxPrice: "99" });
  ["-1", "1e3", "1.001"].forEach((minPrice) => rejects({ minPrice }));
  const q = parseProductQuery({ minPrice: "0", maxPrice: "0.10" });
  assert.equal(q.minPrice, "0");
});

test("cờ inStock/onSale chỉ nhận 0 hoặc 1", () => {
  rejects({ inStock: "true" });
  rejects({ onSale: "yes" });
  assert.equal(parseProductQuery({ inStock: "0" }).inStock, false);
});

test("search dài hơn 100 ký tự bị từ chối, rỗng được bỏ qua", () => {
  rejects({ search: "a".repeat(101) });
  assert.equal(parseProductQuery({ search: "   " }).search, "");
});

test("buildWhere luôn giữ điều kiện công khai và escape LIKE", () => {
  const { where, params } = buildWhere(parseProductQuery({ search: "50%_!" }));
  assert.match(where, /p\.status = 'ACTIVE' AND c\.status = 'ACTIVE'/);
  assert.deepEqual(params, ["%50!%!_!!%", "%50!%!_!!%"]);
});

test("minPrice=0 vẫn được áp dụng", () => {
  const { where, params } = buildWhere(parseProductQuery({ minPrice: "0" }));
  assert.match(where, /p\.sale_price >= \?/);
  assert.deepEqual(params, ["0"]);
});
