import test from "node:test";
import assert from "node:assert/strict";
import { orderTotals, couponInput, toCents, fromCents } from "../src/utils/orderTotals.js";
import { couponFormToBody, couponToForm, emptyCouponForm, isUnlimited } from "../src/utils/couponForm.js";
import { buildCheckoutBody } from "../src/utils/checkoutBody.js";

test("VAT 8% tính sau giảm giá, cộng phí vận chuyển, khớp backend", () => {
  assert.deepEqual(orderTotals({ subtotal: "4960000.00", discount: "496000.00", shipping: "30000.00" }),
    { taxable: "4464000.00", vat: "357120.00", total: "4851120.00" });
  assert.equal(orderTotals({ subtotal: "100000", shipping: "30000" }).total, "138000.00");
  assert.equal(fromCents(toCents("12.5")), "12.50");
});

test("mã giảm giá tự viết hoa và bỏ ký tự lạ", () => {
  assert.equal(couponInput("noel10"), "NOEL10");
  assert.equal(couponInput(" no el!50 "), "NOEL50");
});

test("body đặt hàng chỉ có coupon_code khi đã áp mã", () => {
  const form = { recipient_name: "A", recipient_phone: "0900000001", shipping_address: "x",
    shipping_method_id: "1", payment_method: "COD", note: "" };
  assert.equal("coupon_code" in buildCheckoutBody(form, [1]).body, false);
  assert.equal(buildCheckoutBody(form, [1], "NOEL10").body.coupon_code, "NOEL10");
});

test("form mã giảm giá: không giới hạn, giảm tối đa, đơn tối thiểu", () => {
  const form = { ...emptyCouponForm(), code: "xmas15", description: "Mô tả",
    discount_value: "15", max_discount: "200000", min_order_amount: "500000",
    usage_limit: "100", usage_limit_unlimited: false, usage_per_user_unlimited: true };
  const { body } = couponFormToBody({ ...form, code: "XMAS15" }, false);
  assert.equal(body.code, "XMAS15");
  assert.equal(body.discount_value, 15);
  assert.equal(body.max_discount, 200000);
  assert.equal(body.min_order_amount, 500000);
  assert.equal(body.usage_limit, 100);
  assert.equal(body.usage_per_user, null);
  assert.ok(couponFormToBody({ ...form, discount_value: "120" }, false).error);
  assert.ok(couponFormToBody({ ...form, usage_limit: "0" }, false).error);
  assert.ok(couponFormToBody({ ...form, code: "a" }, false).error);
  assert.equal(couponFormToBody({ ...form, code: "" }, true).body.code, undefined);
});

test("đọc mã từ API vào form", () => {
  const form = couponToForm({ code: "NOEL10", description: null, discount_type: "PERCENT",
    discount_value: "10.00", max_discount: null, min_order_amount: "0.00", usage_limit: null,
    usage_per_user: 2147483647, start_date: "2026-12-01T00:00:00.000Z",
    end_date: "2027-01-31T16:59:59.000Z", status: "ACTIVE" });
  assert.equal(form.discount_value, "10");
  assert.equal(form.usage_limit_unlimited, true);
  assert.equal(form.usage_per_user_unlimited, true);
  assert.equal(isUnlimited(2147483647), true);
});
