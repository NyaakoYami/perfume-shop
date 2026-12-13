// Buổi 13-15: đọc bộ lọc trên URL của các bảng quản lý. Trả về chuỗi query đã
// chuẩn hóa (dùng làm khóa tải dữ liệu) hoặc ném Error có thông báo tiếng Việt.
const orderStatuses = ["PENDING_PAYMENT", "PENDING_CONFIRMATION", "CONFIRMED",
  "PROCESSING", "SHIPPING", "DELIVERED", "COMPLETED", "CANCELLED",
  "DELIVERY_FAILED", "REFUND_REQUESTED", "REFUNDED"];
const paymentStatuses = ["UNPAID", "PAID", "FAILED", "REFUNDED"];
const productStatuses = ["ACTIVE", "INACTIVE", "DISCONTINUED", "OUT"];
const roles = ["CUSTOMER", "MANAGER", "ADMIN"];
const userStatuses = ["ACTIVE", "LOCKED", "DISABLED"];

const fail = (message) => { throw new Error(message); };

const validDay = (text) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
};

const checks = {
  q: (value) => [...value].length <= 100 || fail("Từ khóa tối đa 100 ký tự."),
  page: (value) => (/^[1-9]\d*$/.test(value) && Number(value) <= 1000000) ||
    fail("Trang không hợp lệ."),
  from: (value) => validDay(value) || fail("Ngày bắt đầu không hợp lệ."),
  to: (value) => validDay(value) || fail("Ngày kết thúc không hợp lệ.")
};

const oneOf = (values, message) => (value) => values.includes(value) || fail(message);

const read = (params, rules) => {
  const fields = Object.keys(rules);
  if ([...params.keys()].some((key) => !fields.includes(key)) ||
    fields.some((key) => params.getAll(key).length > 1)) {
    fail("URL có tham số không hỗ trợ hoặc bị lặp.");
  }
  const query = new URLSearchParams();
  for (const key of fields) {
    const value = (params.get(key) ?? "").trim();
    if (value === "") continue;
    rules[key](value);
    query.set(key, value);
  }
  return query;
};

const readOrderFilters = (params) => {
  const query = read(params, { q: checks.q,
    status: oneOf(orderStatuses, "Trạng thái đơn không hợp lệ."),
    payment: oneOf(paymentStatuses, "Trạng thái thanh toán không hợp lệ."),
    from: checks.from, to: checks.to, page: checks.page });
  if (query.get("from") && query.get("to") && query.get("from") > query.get("to")) {
    fail("Ngày bắt đầu không được sau ngày kết thúc.");
  }
  return query;
};

const readUserFilters = (params) => read(params, { q: checks.q,
  role: oneOf(roles, "Vai trò không hợp lệ."),
  status: oneOf(userStatuses, "Trạng thái tài khoản không hợp lệ."), page: checks.page });

const readProductFilters = (params) => read(params, { q: checks.q,
  status: oneOf(productStatuses, "Trạng thái sản phẩm không hợp lệ."), page: checks.page });

// Gửi bộ lọc: đọc form, bỏ số trang, kiểm tra bằng reader rồi ghi lên URL.
const submitFilters = (event, reader, apply, setMessage) => {
  event.preventDefault();
  const raw = new URLSearchParams(new FormData(event.currentTarget));
  raw.delete("page");
  try {
    apply(reader(raw));
    setMessage("");
  } catch (error) {
    setMessage(error.message);
  }
};

export { orderStatuses, paymentStatuses, readOrderFilters, readUserFilters,
  readProductFilters, submitFilters };
