const { fail } = require("./catalogHelpers");
const { cents } = require("./orderMoney");

const vnd = (value) => `${Number(value).toLocaleString("vi-VN")} ₫`;

// Chuẩn hóa mã: bỏ khoảng trắng đầu/cuối, viết hoa.
const normalizeCode = (value) => String(value).trim().toUpperCase();

// Tính tiền giảm (BigInt, đơn vị xu) và kiểm tra điều kiện của mã.
// coupon: hàng từ bảng coupons kèm in_window (0/1, tính bằng NOW() của MySQL).
// used: { total, byUser } số lượt đã dùng, đã loại trừ đơn đang xét.
// options.keep: đơn đang giữ mã đã áp từ trước, chỉ kiểm tra đơn tối thiểu.
const evaluate = (coupon, subtotal, used, options = {}) => {
  if (!coupon) fail(409, "Mã giảm giá không tồn tại");
  if (!options.keep) {
    if (coupon.status !== "ACTIVE") fail(409, "Mã giảm giá đang tạm ngưng");
    if (!Number(coupon.in_window)) fail(409, "Mã giảm giá chưa đến hoặc đã hết hạn");
    if (coupon.usage_limit !== null && used.total >= coupon.usage_limit) {
      fail(409, `Mã ${coupon.code} đã hết lượt sử dụng`);
    }
    if (used.byUser >= coupon.usage_per_user) {
      fail(409, coupon.usage_per_user === 1
        ? `Bạn đã sử dụng mã ${coupon.code} rồi, mỗi khách chỉ dùng được 1 lần`
        : `Bạn đã dùng hết ${coupon.usage_per_user} lượt của mã ${coupon.code}`);
    }
  }
  if (subtotal < cents(coupon.min_order_amount)) {
    fail(409, `Mã ${coupon.code} chỉ áp dụng cho đơn từ ${vnd(coupon.min_order_amount)}`);
  }

  let discount = coupon.discount_type === "PERCENT"
    ? (subtotal * cents(coupon.discount_value)) / 10000n
    : cents(coupon.discount_value);
  if (coupon.max_discount !== null && discount > cents(coupon.max_discount)) {
    discount = cents(coupon.max_discount);
  }
  return discount > subtotal ? subtotal : discount;
};

module.exports = { evaluate, normalizeCode, vnd };
