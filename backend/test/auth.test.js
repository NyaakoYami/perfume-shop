const test = require("node:test");
const assert = require("node:assert/strict");
const v = require("../src/utils/authValidation");

const register = {
  full_name: "Nguyễn Văn A",
  email: "customer03@example.com",
  phone: "0900000005",
  password: "HocVien@123"
};

test("đăng ký hợp lệ", () => {
  assert.equal(v.validRegister(register), true);
});

test("đăng ký từ chối tự nâng quyền và mật khẩu sai", () => {
  assert.equal(v.validRegister({ ...register, role_id: 3 }), false);
  assert.equal(v.validRegister({ ...register, password: "short" }), false);
  assert.equal(v.validRegister({ ...register, password: "ă".repeat(40) }), false);
  assert.equal(v.validRegister({ ...register, phone: undefined }), false);
});

test("hồ sơ chỉ nhận full_name và phone, phone có thể null", () => {
  assert.equal(v.validProfile({ full_name: "An", phone: null }), true);
  assert.equal(v.validProfile({ full_name: "An", phone: "0901234568" }), true);
  assert.equal(v.validProfile({ full_name: "An", phone: null, status: "ACTIVE" }), false);
});
