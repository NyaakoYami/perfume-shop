const orderStatusText = {
  PENDING_PAYMENT: "Chờ thanh toán",
  PENDING_CONFIRMATION: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  PROCESSING: "Đang chuẩn bị",
  SHIPPING: "Đang giao",
  DELIVERED: "Đã giao",
  COMPLETED: "Hoàn tất",
  CANCELLED: "Đã hủy",
  DELIVERY_FAILED: "Giao không thành công",
  REFUND_REQUESTED: "Yêu cầu hoàn tiền",
  REFUNDED: "Đã hoàn tiền"
};

const paymentStatusText = {
  UNPAID: "Chưa thanh toán",
  PAID: "Đã thanh toán",
  FAILED: "Thanh toán thất bại",
  REFUNDED: "Đã hoàn tiền",
  PENDING: "Đang chờ",
  SUCCESS: "Thành công",
  CANCELLED: "Đã hủy"
};

const orderLabel = (status) => orderStatusText[status] || status;
const paymentLabel = (status) => paymentStatusText[status] || status;

const dateText = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString("vi-VN");
};

// Khớp với backend: chỉ hủy khi chưa xử lý và chưa thanh toán thành công.
const canCancel = (order) =>
  ["PENDING_PAYMENT", "PENDING_CONFIRMATION", "CONFIRMED"].includes(order.order_status) &&
  ["UNPAID", "FAILED"].includes(order.payment_status);

export { orderLabel, paymentLabel, dateText, canCancel };
