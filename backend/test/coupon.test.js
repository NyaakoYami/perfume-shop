const test = require("node:test");
const assert = require("node:assert/strict");
const { cents, money, vat } = require("../src/utils/orderMoney");
const { evaluate, normalizeCode } = require("../src/utils/couponMath");
const { couponBody, previewBody, code } = require("../src/utils/couponValidation");
const { orderBody } = require("../src/utils/checkoutValidation");
const { orderEditBody } = require("../src/utils/orderEditValidation");

const noel = (value) => ({ code: `NOEL${value}`, status: "ACTIVE", in_window: 1,
  discount_type: "PERCENT", discount_value: `${value}.00`, max_discount: null,
  min_order_amount: "0.00", usage_limit: null, usage_per_user: 10 });
const none = { total: 0, byUser: 0 };
const status = (code) => (e) => e.statusCode === code;

test("NOEL10/20/50 giảm 10%, 20%, 50% tiền hàng", () => {
  const subtotal = cents("4960000.00");
  assert.equal(money(evaluate(noel(10), subtotal, none)), "496000.00");
  assert.equal(money(evaluate(noel(20), subtotal, none)), "992000.00");
  assert.equal(money(evaluate(noel(50), subtotal, none)), "2480000.00");
});

test("VAT 8% tính sau giảm giá, chưa gồm phí vận chuyển", () => {
  const subtotal = cents("4960000.00");
  const taxable = subtotal - evaluate(noel(10), subtotal, none);
  assert.equal(money(vat(taxable)), "357120.00");
  assert.equal(money(taxable + vat(taxable) + cents("30000.00")), "4851120.00");
  assert.equal(money(vat(cents("0.10"))), "0.00");
});

test("mã FIXED và trần giảm không vượt tiền hàng", () => {
  const fixed = { ...noel(10), discount_type: "FIXED", discount_value: "50000.00" };
  assert.equal(money(evaluate(fixed, cents("30000.00"), none)), "30000.00");
  const capped = { ...noel(50), max_discount: "100000.00" };
  assert.equal(money(evaluate(capped, cents("1000000.00"), none)), "100000.00");
});

test("mã bị từ chối khi tạm ngưng, hết hạn, hết lượt, thiếu đơn tối thiểu", () => {
  const subtotal = cents("100000.00");
  assert.throws(() => evaluate(null, subtotal, none), status(409));
  assert.throws(() => evaluate({ ...noel(10), status: "INACTIVE" }, subtotal, none), status(409));
  assert.throws(() => evaluate({ ...noel(10), in_window: 0 }, subtotal, none), status(409));
  assert.throws(() => evaluate({ ...noel(10), usage_limit: 5 }, subtotal,
    { total: 5, byUser: 0 }), status(409));
  assert.throws(() => evaluate(noel(10), subtotal, { total: 1, byUser: 10 }), status(409));
  assert.throws(() => evaluate({ ...noel(10), usage_per_user: 1 }, subtotal,
    { total: 1, byUser: 1 }), (e) => e.statusCode === 409 && /đã sử dụng mã NOEL10 rồi/.test(e.message));
  assert.equal(money(evaluate({ ...noel(10), usage_per_user: 2 }, subtotal, { total: 1, byUser: 1 })), "10000.00");
  assert.throws(() => evaluate({ ...noel(10), min_order_amount: "500000.00" }, subtotal, none),
    status(409));
});

test("đơn đang giữ mã chỉ bị kiểm tra đơn tối thiểu", () => {
  const expired = { ...noel(10), status: "INACTIVE", in_window: 0 };
  assert.equal(money(evaluate(expired, cents("100000.00"), none, { keep: true })), "10000.00");
  assert.throws(() => evaluate({ ...expired, min_order_amount: "500000.00" },
    cents("100000.00"), none, { keep: true }), status(409));
});

test("mã tự viết hoa và chỉ nhận ký tự hợp lệ", () => {
  assert.equal(normalizeCode(" noel10 "), "NOEL10");
  assert.equal(code(" noel10 "), "NOEL10");
  for (const bad of ["ab", "no el", "noel!", 5, "", "x".repeat(51)]) {
    assert.throws(() => code(bad), status(400));
  }
  assert.equal(previewBody({ code: "noel20", cart_item_ids: [1, 2] }).code, "NOEL20");
  assert.throws(() => previewBody({ code: "noel20", cart_item_ids: [1, 1] }), status(400));
});

test("đặt hàng nhận coupon_code tùy chọn và viết hoa", () => {
  const base = { cart_item_ids: [1], recipient_name: "A", recipient_phone: "0900000001",
    shipping_address: "x", shipping_method_id: 1, payment_method: "COD" };
  assert.equal(orderBody(base).coupon_code, null);
  assert.equal(orderBody({ ...base, coupon_code: "noel10" }).coupon_code, "NOEL10");
  assert.throws(() => orderBody({ ...base, coupon_code: "!!" }), status(400));
});

test("body tạo/sửa mã giảm giá được kiểm tra chặt", () => {
  const body = { code: "xmas15", discount_type: "PERCENT", discount_value: 15,
    start_date: "2026-12-01 00:00", end_date: "2026-12-31T23:59" };
  const parsed = couponBody(body, true);
  assert.equal(parsed.code, "XMAS15");
  assert.equal(parsed.discount_value, "15.00");
  assert.equal(parsed.start_date, "2026-12-01 00:00:00");
  assert.equal(parsed.usage_per_user, 1);
  assert.equal(couponBody({ ...body, usage_per_user: null }, true).usage_per_user, 2147483647);
  assert.equal(couponBody({ ...body, usage_limit: null, max_discount: 200000 }, true).max_discount, "200000.00");
  assert.throws(() => couponBody({ ...body, usage_per_user: 0 }, true), status(400));
  assert.throws(() => couponBody({ ...body, discount_value: 101 }, true), status(400));
  assert.throws(() => couponBody({ ...body, discount_value: 0 }, true), status(400));
  assert.throws(() => couponBody({ ...body, end_date: "2026-11-30 00:00" }, true), status(400));
  assert.throws(() => couponBody({ ...body, start_date: "2026-02-31 00:00" }, true), status(400));
  assert.throws(() => couponBody({ ...body, discount_type: "BOGO" }, true), status(400));
  assert.throws(() => couponBody({ ...body, extra: 1 }, true), status(400));
  assert.throws(() => couponBody({ ...body, discount_value: 10.555 }, true), status(400));
});

test("body sửa đơn: số lượng, sản phẩm không trùng, mã giảm giá giữ/gỡ/đổi", () => {
  const items = [{ product_id: 5, quantity: 2 }, { product_id: 6, quantity: 1 }];
  assert.deepEqual(orderEditBody({ items }), { items });
  assert.equal(orderEditBody({ items, coupon_code: null }).coupon_code, null);
  assert.equal(orderEditBody({ items, coupon_code: "noel50" }).coupon_code, "NOEL50");
  assert.equal("coupon_code" in orderEditBody({ items }), false);
  for (const bad of [{ items: [] }, { items: [{ product_id: 5, quantity: 0 }] },
    { items: [{ product_id: 5, quantity: 1.5 }] }, { items: [{ product_id: "5", quantity: 1 }] },
    { items: [{ product_id: 5, quantity: 1 }, { product_id: 5, quantity: 2 }] },
    { items: [{ product_id: 5, quantity: 1001 }] }, { items, extra: true }, {}]) {
    assert.throws(() => orderEditBody(bad), status(400));
  }
});
