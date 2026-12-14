// Chuyển đổi giữa form mã giảm giá (chuỗi) và body API.
const UNLIMITED = 2147483647;

const isUnlimited = (value) => Number(value) >= UNLIMITED;

const pad = (n) => String(n).padStart(2, "0");
// Giá trị cho ô datetime-local (giờ địa phương).
const toLocalInput = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const emptyCouponForm = () => {
  const start = new Date();
  const end = new Date(start.getTime() + 30 * 24 * 3600 * 1000);
  return {
    code: "", description: "", discount_type: "PERCENT", discount_value: "",
    max_discount: "", min_order_amount: "", usage_limit: "", usage_limit_unlimited: true,
    usage_per_user: "1", usage_per_user_unlimited: false,
    start_date: toLocalInput(start), end_date: toLocalInput(end), status: "ACTIVE"
  };
};

const money = (value) => (value === null || value === undefined ? "" : String(Number(value)));

const couponToForm = (coupon) => ({
  code: coupon.code, description: coupon.description || "",
  discount_type: coupon.discount_type, discount_value: money(coupon.discount_value),
  max_discount: money(coupon.max_discount),
  min_order_amount: Number(coupon.min_order_amount) > 0 ? money(coupon.min_order_amount) : "",
  usage_limit: coupon.usage_limit === null ? "" : String(coupon.usage_limit),
  usage_limit_unlimited: coupon.usage_limit === null,
  usage_per_user: isUnlimited(coupon.usage_per_user) ? "1" : String(coupon.usage_per_user),
  usage_per_user_unlimited: isUnlimited(coupon.usage_per_user),
  start_date: toLocalInput(coupon.start_date), end_date: toLocalInput(coupon.end_date),
  status: coupon.status
});

const number = (text) => (text.trim() === "" ? null : Number(text.trim().replace(",", ".")));

// Trả { body } hoặc { error } tiếng Việt. Backend kiểm tra lại mọi giá trị.
const couponFormToBody = (form, editing) => {
  const code = form.code.trim().toUpperCase();
  if (!editing && !/^[A-Z0-9_-]{3,50}$/.test(code)) {
    return { error: "Tên mã gồm 3 đến 50 ký tự chữ, số, gạch dưới hoặc gạch ngang." };
  }
  const value = number(form.discount_value);
  if (value === null || !Number.isFinite(value) || value <= 0) return { error: "Nhập mức giảm lớn hơn 0." };
  if (form.discount_type === "PERCENT" && value > 100) return { error: "Phần trăm giảm tối đa 100." };

  const max = form.discount_type === "PERCENT" ? number(form.max_discount) : null;
  const min = number(form.min_order_amount) ?? 0;
  if ((max !== null && (!Number.isFinite(max) || max < 0)) || !Number.isFinite(min) || min < 0) {
    return { error: "Số tiền giảm tối đa và đơn tối thiểu phải là số không âm." };
  }
  const intOrNull = (text, unlimited, label) => {
    if (unlimited) return { value: null };
    const n = number(text);
    if (n === null || !Number.isInteger(n) || n < 1) return { error: `${label} phải là số nguyên từ 1, hoặc chọn không giới hạn.` };
    return { value: n };
  };
  const total = intOrNull(form.usage_limit, form.usage_limit_unlimited, "Tổng lượt sử dụng");
  if (total.error) return { error: total.error };
  const each = intOrNull(form.usage_per_user, form.usage_per_user_unlimited, "Lượt sử dụng mỗi khách");
  if (each.error) return { error: each.error };
  if (!form.start_date || !form.end_date) return { error: "Chọn thời gian bắt đầu và kết thúc." };
  if (form.end_date < form.start_date) return { error: "Thời gian kết thúc phải sau thời gian bắt đầu." };

  const body = {
    description: form.description.trim() || null,
    discount_type: form.discount_type, discount_value: value, max_discount: max,
    min_order_amount: min, usage_limit: total.value, usage_per_user: each.value,
    start_date: form.start_date, end_date: form.end_date, status: form.status
  };
  if (!editing) body.code = code;
  return { body };
};

const offerLabel = (coupon) => {
  const base = coupon.discount_type === "PERCENT"
    ? `Giảm ${Number(coupon.discount_value)}%`
    : `Giảm ${Number(coupon.discount_value).toLocaleString("vi-VN")} ₫`;
  return coupon.max_discount === null || coupon.max_discount === undefined
    ? base : `${base}, tối đa ${Number(coupon.max_discount).toLocaleString("vi-VN")} ₫`;
};

export { UNLIMITED, isUnlimited, toLocalInput, emptyCouponForm, couponToForm,
  couponFormToBody, offerLabel };
