// Buổi 15 - quản trị người dùng: kiểm tra đầu vào, quy tắc nghiệp vụ và chặn khi thiếu token.
process.env.JWT_SECRET = process.env.JWT_SECRET || "x".repeat(40);
const test = require("node:test");
const assert = require("node:assert/strict");
const v = require("../src/utils/adminUserValidation");
const { guardChange } = require("../src/services/adminUserService");
const app = require("../src/app");
const pool = require("../src/config/database");

const bad = (fn) => assert.throws(fn, (error) => error.statusCode === 400);

test("bộ lọc người dùng: mặc định, đủ trường và giá trị sai", () => {
  assert.deepEqual(v.userFilters({}), { page: 1, limit: 10, q: null,
    role: null, status: null });
  assert.deepEqual(v.userFilters({ q: " an ", role: "MANAGER", status: "LOCKED", page: "3" }),
    { page: 3, limit: 10, q: "an", role: "MANAGER", status: "LOCKED" });
  bad(() => v.userFilters({ role: "GUEST" }));
  bad(() => v.userFilters({ status: "BANNED" }));
  bad(() => v.userFilters({ sort: "email" }));
  bad(() => v.userFilters({ q: ["a", "b"] }));
});

test("tạo Manager: chuẩn hóa email, từ chối role và mật khẩu yếu", () => {
  const body = { full_name: " Quản lý 2 ", email: "Manager02@Example.com ",
    phone: "0901234599", password: "Demo@1234" };
  assert.deepEqual(v.managerBody(body), { full_name: "Quản lý 2",
    email: "manager02@example.com", phone: "0901234599", password: "Demo@1234" });
  bad(() => v.managerBody({ ...body, role: "ADMIN" }));
  bad(() => v.managerBody({ ...body, password: "123" }));
  bad(() => v.managerBody({ ...body, email: "khong-phai-email" }));
});

test("đổi vai trò/trạng thái chỉ nhận đúng một trường hợp lệ", () => {
  assert.deepEqual(v.roleBody({ role: "MANAGER" }), { role: "MANAGER" });
  assert.deepEqual(v.statusBody({ status: "LOCKED" }), { status: "LOCKED" });
  bad(() => v.roleBody({ role: "OWNER" }));
  bad(() => v.roleBody({ role: "ADMIN", status: "ACTIVE" }));
  bad(() => v.statusBody({ status: "DELETED" }));
  bad(() => v.statusBody({}));
});

const admin = { id: 1, role: "ADMIN", status: "ACTIVE" };
const conflict = (fn) => assert.throws(fn, (error) => error.statusCode === 409);

test("không tự đổi quyền hoặc trạng thái của chính mình", () => {
  conflict(() => guardChange({ actor: admin, target: admin, changes: { status: "LOCKED" },
    otherActiveAdmins: 3 }));
});

test("luôn còn ít nhất một Admin ACTIVE", () => {
  const target = { id: 2, role: "ADMIN", status: "ACTIVE" };
  conflict(() => guardChange({ actor: admin, target, changes: { role: "MANAGER" },
    otherActiveAdmins: 0 }));
  conflict(() => guardChange({ actor: admin, target, changes: { status: "LOCKED" },
    otherActiveAdmins: 0 }));
  assert.doesNotThrow(() => guardChange({ actor: admin, target,
    changes: { status: "LOCKED" }, otherActiveAdmins: 1 }));
});

test("Admin vừa bị khóa (thao tác đồng thời) không được đổi người khác", () => {
  assert.throws(() => guardChange({ actor: { ...admin, status: "LOCKED" },
    target: { id: 3, role: "CUSTOMER", status: "ACTIVE" }, changes: { status: "LOCKED" },
    otherActiveAdmins: 1 }), (error) => error.statusCode === 403);
});

test.describe("route /api/admin", () => {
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

  test("thiếu token trả 401 cho mọi API quản trị", async () => {
    const calls = [["GET", "/api/admin/users"], ["GET", "/api/admin/users/1"],
      ["POST", "/api/admin/managers"], ["PATCH", "/api/admin/users/2/role"],
      ["PATCH", "/api/admin/users/2/status"], ["POST", "/api/management/uploads"]];
    for (const [method, path] of calls) {
      const response = await fetch(`${base}${path}`, { method });
      assert.equal(response.status, 401, `${method} ${path}`);
    }
  });
});
