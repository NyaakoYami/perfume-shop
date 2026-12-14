const { randomUUID } = require("crypto");
const withTransaction = require("../utils/withTransaction");
const cart = require("../models/commerceModel");
const orders = require("../models/orderModel");
const checkout = require("../models/checkoutModel");
const { unavailable } = require("./cartService");
const { fail } = require("../utils/catalogHelpers");
const { cents, money, vat } = require("../utils/orderMoney");
const coupons = require("./couponService");
const couponModel = require("../models/couponModel");

const create = (userId, body) => withTransaction(async (db) => {
  const cartId = await cart.lockCart(db, userId);
  const rows = await cart.items(db, cartId);
  const selected = rows.filter((row) => body.cart_item_ids.includes(row.id));
  if (selected.length !== body.cart_item_ids.length) {
    fail(409, "Giỏ đã thay đổi hoặc có dòng không thuộc giỏ của bạn");
  }

  const lines = [];
  let subtotal = 0n;
  for (const row of selected) {
    const product = await cart.lockProduct(db, row.product_id);
    const reason = unavailable(product, row.quantity);
    if (reason) fail(409, reason);
    const lineTotal = money(cents(product.sale_price) * BigInt(row.quantity));
    subtotal += cents(lineTotal);
    lines.push({ product, quantity: row.quantity, lineTotal });
  }

  const shipping = await checkout.lockShipping(db, body.shipping_method_id);
  const payment = await checkout.lockPayment(db, body.payment_method);
  if (!shipping || !payment) fail(409, "Vận chuyển hoặc thanh toán không khả dụng");

  let discount = 0n;
  let coupon = null;
  if (body.coupon_code) {
    ({ coupon, discount } = await coupons.apply(db,
      { code: body.coupon_code, userId, subtotal }));
  }

  const totals = { subtotal: money(subtotal), shipping_fee: shipping.base_fee,
    discount_amount: money(discount), coupon_id: coupon ? coupon.id : null,
    vat_amount: money(vat(subtotal - discount)),
    total_amount: money(subtotal - discount + vat(subtotal - discount) +
      cents(shipping.base_fee)) };
  const code = `ORD-${randomUUID()}`;
  const status = body.payment_method === "COD"
    ? "PENDING_CONFIRMATION" : "PENDING_PAYMENT";
  const id = await orders.insert(db, userId, body, totals, payment.id, code, status);
  for (const line of lines) {
    await orders.addItem(db, id, line.product, line.quantity, line.lineTotal);
  }
  if (coupon) await couponModel.setUsage(db, coupon.id, userId, id, totals.discount_amount);
  await orders.beginHistory(db, id, userId, status);
  await cart.removeItems(db, cartId, body.cart_item_ids);
  await cart.touch(db, cartId);

  return { id, order_code: code, subtotal: totals.subtotal,
    shipping_fee: totals.shipping_fee, discount_amount: totals.discount_amount,
    vat_amount: totals.vat_amount, total_amount: totals.total_amount, coupon_code: coupon ? coupon.code : null,
    order_status: status, payment_status: "UNPAID" };
});

const list = (userId, page, limit) => orders.list(userId, page, limit);

const detail = (userId, id) => withTransaction(async (db) => {
  // Chi doc: transaction giu snapshot khi buoi 07 bo sung cap nhat don.
  const order = await orders.detail(db, userId, id);
  if (!order) fail(404, "Không tìm thấy đơn hàng của bạn");
  return order;
});

module.exports = { create, list, detail };
