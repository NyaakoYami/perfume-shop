const model = require("../models/orderWorkflowModel");
const withTransaction = require("../utils/withTransaction");
const { fail } = require("../utils/catalogHelpers");
const couponModel = require("../models/couponModel");
const paymentModel = require("../models/paymentModel");

const nextStatus = {
  PENDING_CONFIRMATION: "CONFIRMED", CONFIRMED: "PROCESSING",
  PROCESSING: "SHIPPING", SHIPPING: "DELIVERED", DELIVERED: "COMPLETED"
};

const list = (filters) => withTransaction((db) => model.list(db, filters));

const detail = (id) => withTransaction(async (db) => {
  const order = await model.detail(db, id);
  if (!order) fail(404, "Không tìm thấy đơn hàng");
  return order;
});

const change = (id, status, actor) => withTransaction(async (db) => {
  const order = await model.lock(db, id);
  if (!order) fail(404, "Không tìm thấy đơn hàng");
  if (order.order_status === status) return { id, order_status: status };
  if (nextStatus[order.order_status] !== status) {
    fail(409, "Không được bỏ bước hoặc lùi trạng thái đơn");
  }
  if (order.payment_method === "COD" && order.order_status === "PENDING_CONFIRMATION" &&
    actor.role !== "ADMIN") {
    fail(403, "Đơn thanh toán khi nhận hàng cần Admin xác nhận");
  }
  if ((order.payment_method !== "COD" || status === "COMPLETED") &&
    order.payment_status !== "PAID") fail(409, "Đơn chưa thanh toán");

  await model.change(db, id, status);
  await model.history(db, order, status, actor.id,
    actor.role === "ADMIN" ? "Admin cập nhật đơn" : "Manager cập nhật đơn");
  return { id, order_status: status };
});

const cancel = (id, actor, reason) => withTransaction(async (db) => {
  const order = await model.lock(db, id);
  if (!order || (actor.role === "CUSTOMER" && order.user_id !== actor.id)) {
    fail(404, "Không tìm thấy đơn hàng");
  }
  if (["CANCELLED", "REFUNDED"].includes(order.order_status)) {
    return { id, order_status: order.order_status };
  }

  const staff = ["MANAGER", "ADMIN"].includes(actor.role);
  const delivered = ["DELIVERED", "COMPLETED"].includes(order.order_status);
  const allowed = ["PENDING_PAYMENT", "PENDING_CONFIRMATION", "CONFIRMED"];
  const refund = staff && delivered;
  if (!refund && (!allowed.includes(order.order_status) ||
    !["UNPAID", "FAILED"].includes(order.payment_status))) {
    fail(409, "Chỉ hủy đơn chưa xử lý và chưa thanh toán thành công");
  }

  // Đơn đã giao: đã thu tiền thì hoàn tiền (REFUNDED), chưa thu COD thì chỉ hủy đơn.
  const paid = order.payment_status === "PAID";
  const finalStatus = refund && paid ? "REFUNDED" : "CANCELLED";

  await model.cancelAttempts(db, id);
  if (refund && paid) {
    await paymentModel.refundAll(db, id);
    await paymentModel.orderPayment(db, id, "REFUNDED");
  }
  await couponModel.clearUsage(db, id);
  for (const item of await model.items(db, id)) {
    await model.restore(db, item.product_id, item.quantity);
  }
  await model.change(db, id, finalStatus, reason);
  await model.history(db, order, finalStatus, actor.id,
    refund ? `Hoàn đơn đã giao${paid ? ", hoàn tiền" : ""}: ${reason}`.slice(0, 1000) : reason);
  return { id, order_status: finalStatus,
    payment_status: refund && paid ? "REFUNDED" : order.payment_status };
});

module.exports = { list, detail, change, cancel };
