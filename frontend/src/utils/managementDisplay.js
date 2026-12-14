// Buổi 13-15: nhãn tiếng Việt và quy tắc hiển thị cho khu vực quản lý.
const productStatusText = { ACTIVE: "Đang bán", INACTIVE: "Tạm ẩn", DISCONTINUED: "Ngừng kinh doanh" };
const categoryStatusText = { ACTIVE: "Hiển thị", INACTIVE: "Tạm ẩn" };
const roleText = { CUSTOMER: "Khách hàng", MANAGER: "Quản lý", ADMIN: "Quản trị viên" };
const userStatusText = { ACTIVE: "Hoạt động", LOCKED: "Đã khóa", DISABLED: "Vô hiệu hóa" };
const paymentMethodText = { COD: "Thanh toán khi nhận hàng", SIMULATED: "Thanh toán mô phỏng" };

const label = (table) => (value) => table[value] || value;
const productStatusLabel = label(productStatusText);
const categoryStatusLabel = label(categoryStatusText);
const roleLabel = label(roleText);
const userStatusLabel = label(userStatusText);
const paymentMethodLabel = label(paymentMethodText);

// Khớp backend (orderWorkflowService.nextStatus): chỉ đi tiếp từng bước.
const nextOrderStatus = {
  PENDING_CONFIRMATION: "CONFIRMED", CONFIRMED: "PROCESSING",
  PROCESSING: "SHIPPING", SHIPPING: "DELIVERED", DELIVERED: "COMPLETED"
};

// Lý do chưa được chuyển bước tiếp theo, hoặc "" nếu được phép.
const nextStepBlocker = (order, role) => {
  const next = nextOrderStatus[order.order_status];
  if (!next) return "Đơn không còn bước tiếp theo.";
  if (order.payment_method === "COD" && order.order_status === "PENDING_CONFIRMATION" &&
    role !== "ADMIN") {
    return "Đơn thanh toán khi nhận hàng cần Admin xác nhận.";
  }
  if ((order.payment_method !== "COD" || next === "COMPLETED") &&
    order.payment_status !== "PAID") {
    return order.payment_method === "COD"
      ? "Cần ghi nhận đã thu tiền COD trước khi hoàn tất đơn."
      : "Đơn chưa được thanh toán.";
  }
  return "";
};

const canCollectCod = (order) => order.payment_method === "COD" &&
  order.order_status === "DELIVERED" && order.payment_status === "UNPAID";

// Manager/Admin được hoàn đơn đã giao: hoàn tiền (nếu đã thu), hoàn kho, trả lượt mã giảm giá.
const canRefundDelivered = (order) => ["DELIVERED", "COMPLETED"].includes(order.order_status);

// "Nước hoa Nữ Chanel" -> "nuoc-hoa-nu-chanel" (khớp quy tắc slug của backend).
const slugify = (text) => text.normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 150);

export { productStatusText, categoryStatusText, roleText, userStatusText,
  productStatusLabel, categoryStatusLabel, roleLabel, userStatusLabel,
  paymentMethodLabel, nextOrderStatus, nextStepBlocker, canCollectCod, canRefundDelivered, slugify };
