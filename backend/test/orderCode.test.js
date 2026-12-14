const test = require("node:test");
const assert = require("node:assert/strict");
const { orderCode } = require("../src/utils/orderCode");

test("mã đơn dài 20 ký tự, 12 ký tự cuối là HHmm + ddMMyyyy", () => {
  const code = orderCode(new Date(2026, 11, 5, 9, 7));
  assert.equal(code.length, 20);
  assert.match(code, /^YP[A-Z0-9]{6}\d{12}$/);
  assert.equal(code.slice(-12), "090705122026");
  assert.ok(!/[\/:\-]/.test(code));
});

test("hai mã cùng phút vẫn khác nhau", () => {
  const now = new Date(2026, 11, 5, 9, 7);
  const codes = new Set(Array.from({ length: 500 }, () => orderCode(now)));
  assert.equal(codes.size, 500);
});
