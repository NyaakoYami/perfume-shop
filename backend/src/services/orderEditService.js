const model = require("../models/orderWorkflowModel");
const orders = require("../models/orderModel");
const cart = require("../models/commerceModel");
const couponModel = require("../models/couponModel");
const coupons = require("./couponService");
const { unavailable } = require("./cartService");
const withTransaction = require("../utils/withTransaction");
const { fail } = require("../utils/catalogHelpers");
const { cents, money, vat } = require("../utils/orderMoney");

const EDITABLE = ["PENDING_PAYMENT", "PENDING_CONFIRMATION", "CONFIRMED"];

// Manager sửa đơn: đổi số lượng, thêm/bớt sản phẩm, áp hoặc gỡ mã giảm giá.
// Dòng cũ giữ giá lúc đặt, dòng mới lấy giá hiện tại. Tồn kho, tổng tiền và
// lượt dùng mã được đổi trong cùng một transaction.
const edit = (id, body, actorId) => withTransaction(async (db) => {
  const order = await model.lock(db, id);
  if (!order) fail(404, "Không tìm thấy đơn hàng");
  if (!EDITABLE.includes(order.order_status) ||
    !["UNPAID", "FAILED"].includes(order.payment_status)) {
    fail(409, "Chỉ sửa được đơn chưa xử lý và chưa thanh toán thành công");
  }

  const old = await model.itemRows(db, id);
  const oldBy = new Map(old.map((row) => [row.product_id, row]));
  const wanted = body.items;

  // Khóa sản phẩm theo thứ tự id tăng dần để hai lần sửa đồng thời không khóa chéo.
  const ids = [...new Set([...old.map((row) => row.product_id),
    ...wanted.map((item) => item.product_id)])].sort((a, b) => a - b);
  const products = new Map();
  for (const productId of ids) products.set(productId, await cart.lockProduct(db, productId));

  const notes = [];
  let subtotal = 0n;
  for (const want of wanted) {
    const product = products.get(want.product_id);
    if (!product) fail(404, `Không tìm thấy sản phẩm #${want.product_id}`);
    const prev = oldBy.get(want.product_id);

    if (prev) {
      const delta = want.quantity - prev.quantity;
      if (delta > 0) {
        const reason = unavailable(product, delta);
        if (reason) fail(409, `${prev.product_name}: ${reason}`);
        await model.take(db, prev.product_id, delta);
      } else if (delta < 0) {
        await model.restore(db, prev.product_id, -delta);
      }
      const lineTotal = money(cents(prev.unit_price) * BigInt(want.quantity));
      if (delta !== 0) {
        await model.setItem(db, prev.id, want.quantity, lineTotal);
        notes.push(`${prev.product_name}: SL ${prev.quantity} → ${want.quantity}`);
      }
      subtotal += cents(lineTotal);
    } else {
      const reason = unavailable(product, want.quantity);
      if (reason) fail(409, `${product.name}: ${reason}`);
      const lineTotal = money(cents(product.sale_price) * BigInt(want.quantity));
      await orders.addItem(db, id, product, want.quantity, lineTotal);
      notes.push(`thêm ${product.name} x${want.quantity}`);
      subtotal += cents(lineTotal);
    }
  }
  for (const prev of old) {
    if (wanted.some((item) => item.product_id === prev.product_id)) continue;
    await model.restore(db, prev.product_id, prev.quantity);
    await model.removeItem(db, prev.id);
    notes.push(`bỏ ${prev.product_name}`);
  }

  // Mã giảm giá: không gửi/gửi lại đúng mã đang gắn = giữ; null = gỡ; mã khác = áp mới.
  const current = order.coupon_id ? await couponModel.lockById(db, order.coupon_id) : null;
  const same = current && body.coupon_code === current.code;
  let coupon = null;
  let discount = 0n;
  if (body.coupon_code === undefined || same) {
    if (current) ({ coupon, discount } = await coupons.reapply(db, order, subtotal));
  } else if (body.coupon_code !== null) {
    ({ coupon, discount } = await coupons.apply(db, { code: body.coupon_code,
      userId: order.user_id, subtotal, orderId: id }));
  }
  if ((coupon ? coupon.id : null) !== (order.coupon_id || null)) {
    notes.push(coupon ? `áp mã ${coupon.code}` : `gỡ mã ${current.code}`);
  }

  const taxable = subtotal - discount;
  const totals = { subtotal: money(subtotal), discount_amount: money(discount),
    coupon_id: coupon ? coupon.id : null, vat_amount: money(vat(taxable)),
    total_amount: money(taxable + vat(taxable) + cents(order.shipping_fee)) };
  const changed = notes.length > 0 || totals.total_amount !== order.total_amount ||
    totals.discount_amount !== order.discount_amount ||
    totals.vat_amount !== order.vat_amount;
  if (!changed) return model.detail(db, id);

  await model.setTotals(db, id, totals);
  if (coupon) await couponModel.setUsage(db, coupon.id, order.user_id, id, totals.discount_amount);
  else await couponModel.clearUsage(db, id);
  // Số tiền đổi thì phiên thanh toán mô phỏng đang chờ không còn khớp đơn.
  if (order.order_status === "PENDING_PAYMENT") await model.cancelAttempts(db, id);
  await model.history(db, order, order.order_status, actorId,
    `Manager sửa đơn: ${notes.length ? notes.join("; ") : "tính lại tổng tiền"}`);
  return model.detail(db, id);
});

module.exports = { edit };
