const { fail } = require("./catalogHelpers");
const { object, text, page } = require("./workflowValidation");

const CODE = /^[A-Z0-9_-]{3,50}$/;
const DATE = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/;

const code = (value) => {
  const normalized = typeof value === "string" ? value.trim().toUpperCase() : "";
  if (!CODE.test(normalized)) {
    fail(400, "Mã gồm 3 đến 50 ký tự chữ, số, gạch dưới hoặc gạch ngang");
  }
  return normalized;
};

// Số tiền không âm, tối đa 2 chữ số lẻ, trả về chuỗi DECIMAL.
const amount = (value, field) => {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 ||
    value > 999999999999 || Math.round(value * 100) / 100 !== value) {
    fail(400, `${field} không hợp lệ`);
  }
  return value.toFixed(2);
};

// usage_per_user = null nghĩa là không giới hạn, lưu bằng giá trị INT lớn nhất.
const UNLIMITED = 2147483647;

const count = (value, field, nullable) => {
  if (nullable && value === null) return null;
  if (!Number.isInteger(value) || value < 1 || value > 2147483647) {
    fail(400, `${field} phải là số nguyên dương`);
  }
  return value;
};

const dateTime = (value, field) => {
  const match = typeof value === "string" ? DATE.exec(value.trim()) : null;
  if (!match) fail(400, `${field} không hợp lệ (YYYY-MM-DD HH:mm)`);
  const [, y, mo, d, h, mi, s = "00"] = match;
  const parsed = new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi, +s));
  if (parsed.getUTCMonth() !== +mo - 1 || parsed.getUTCDate() !== +d ||
    +h > 23 || +mi > 59 || +s > 59) fail(400, `${field} không hợp lệ`);
  return `${y}-${mo}-${d} ${h}:${mi}:${s}`;
};

const FIELDS = ["description", "discount_type", "discount_value", "max_discount",
  "min_order_amount", "usage_limit", "usage_per_user", "start_date", "end_date",
  "status"];

const couponBody = (body, creating = false) => {
  const fields = creating ? ["code", ...FIELDS] : FIELDS;
  object(body, fields, fields.filter((key) =>
    !["description", "max_discount", "usage_limit", "min_order_amount",
      "usage_per_user", "status"].includes(key)));

  const type = body.discount_type;
  if (!["PERCENT", "FIXED"].includes(type)) fail(400, "discount_type phải là PERCENT hoặc FIXED");
  const value = amount(body.discount_value, "discount_value");
  if (Number(value) <= 0) fail(400, "Mức giảm phải lớn hơn 0");
  if (type === "PERCENT" && Number(value) > 100) fail(400, "Phần trăm giảm tối đa 100");

  const start = dateTime(body.start_date, "start_date");
  const end = dateTime(body.end_date, "end_date");
  if (end < start) fail(400, "Ngày kết thúc phải sau ngày bắt đầu");

  const status = body.status === undefined ? "ACTIVE" : body.status;
  if (!["ACTIVE", "INACTIVE"].includes(status)) fail(400, "status không hợp lệ");
  const description = body.description === undefined || body.description === null
    ? null : text(body.description, 1000);

  return {
    ...(creating ? { code: code(body.code) } : {}),
    description, discount_type: type, discount_value: value,
    max_discount: body.max_discount === undefined || body.max_discount === null
      ? null : amount(body.max_discount, "max_discount"),
    min_order_amount: body.min_order_amount === undefined
      ? "0.00" : amount(body.min_order_amount, "min_order_amount"),
    usage_limit: body.usage_limit === undefined ? null : count(body.usage_limit, "usage_limit", true),
    usage_per_user: body.usage_per_user === undefined ? 1
      : body.usage_per_user === null ? UNLIMITED
        : count(body.usage_per_user, "usage_per_user", false),
    start_date: start, end_date: end, status
  };
};

const previewBody = (body) => {
  object(body, ["code", "cart_item_ids"]);
  const ids = body.cart_item_ids;
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > 100 ||
    ids.some((id) => !Number.isInteger(id) || id < 1) ||
    new Set(ids).size !== ids.length) fail(400, "cart_item_ids không hợp lệ");
  return { code: code(body.code), cart_item_ids: ids };
};

// Chỉnh nhanh: remaining (số nguyên ≥ 0) và/hoặc status.
const adjustBody = (body) => {
  object(body, ["remaining", "status"], []);
  const result = {};
  if (body.remaining !== undefined) {
    if (!Number.isInteger(body.remaining) || body.remaining < 0 || body.remaining > 2147483647) {
      fail(400, "Số lượng còn lại phải là số nguyên từ 0 trở lên");
    }
    result.remaining = body.remaining;
  }
  if (body.status !== undefined) {
    if (!["ACTIVE", "INACTIVE"].includes(body.status)) fail(400, "Trạng thái không hợp lệ");
    result.status = body.status;
  }
  if (Object.keys(result).length === 0) fail(400, "Cần số lượng còn lại hoặc trạng thái");
  return result;
};

module.exports = { adjustBody, couponBody, previewBody, code, page, UNLIMITED };
