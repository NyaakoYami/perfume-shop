// Kiểm tra định tuyến/phân quyền ở những nhánh trả lời trước khi chạm CSDL.
process.env.JWT_SECRET = "x".repeat(40);
const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../src/app");
const pool = require("../src/config/database");

let server;
let base;

test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  server.close();
  await pool.end();
});

const call = async (method, path, body) => {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { status: response.status, body: await response.json() };
};

test("API gốc chạy", async () => {
  const { status } = await call("GET", "/");
  assert.equal(status, 200);
});

test("route không tồn tại trả 404 (kể cả dưới /api)", async () => {
  assert.equal((await call("GET", "/api/khong-co")).status, 404);
});

test("các API cần đăng nhập trả 401 khi thiếu token", async () => {
  for (const [method, path] of [["GET", "/api/users/me"], ["GET", "/api/cart"],
    ["POST", "/api/orders"], ["GET", "/api/management/products"],
    ["POST", "/api/products"], ["PATCH", "/api/orders/1/cancel"],
    ["POST", "/api/products/1/reviews"], ["DELETE", "/api/reviews/1"]]) {
    assert.equal((await call(method, path, method === "GET" ? undefined : {})).status,
      401, `${method} ${path}`);
  }
});

test("JSON lỗi trả 400", async () => {
  const response = await fetch(`${base}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: "{"
  });
  assert.equal(response.status, 400);
});

test("query tìm kiếm sai trả 400 trước khi truy vấn", async () => {
  assert.equal((await call("GET", "/api/products?page=0")).status, 400);
  assert.equal((await call("GET", "/api/products?sort=rating_desc")).status, 400);
  assert.equal((await call("GET", "/api/products/abc")).status, 400);
});

test("đăng ký thiếu trường trả 400", async () => {
  const { status, body } = await call("POST", "/api/auth/register", { email: "a@b.vn" });
  assert.equal(status, 400);
  assert.equal(body.success, false);
});
