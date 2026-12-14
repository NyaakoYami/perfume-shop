const model = require("../models/couponModel");
const cart = require("../models/commerceModel");
const withTransaction = require("../utils/withTransaction");
const { fail } = require("../utils/catalogHelpers");
const { cents, money } = require("../utils/orderMoney");
const { evaluate } = require("../utils/couponMath");

// Dùng chung cho tạo đơn và sửa đơn (gọi trong transaction đang mở).
// Khóa dòng coupon, kiểm tra điều kiện, trả { coupon, discount } (discount là BigInt).
const apply = async (db, { code, userId, subtotal, orderId = 0, keep = false }) => {
  const coupon = await model.lockByCode(db, code);
  const used = coupon ? await model.used(db, coupon.id, userId, orderId)
    : { total: 0, byUser: 0 };
  return { coupon, discount: evaluate(coupon, subtotal, used, { keep }) };
};

// Giữ mã đã gắn trên đơn: chỉ kiểm tra lại đơn tối thiểu và tính lại mức giảm.
const reapply = async (db, order, subtotal) => {
  const coupon = await model.lockById(db, order.coupon_id);
  return { coupon, discount: evaluate(coupon, subtotal, { total: 0, byUser: 0 },
    { keep: true }) };
};

const available = (userId) => model.available(userId);

// Xem trước mức giảm cho các dòng giỏ đã chọn của khách (không ghi dữ liệu).
const preview = (userId, body) => withTransaction(async (db) => {
  const cartId = await cart.lockCart(db, userId);
  const rows = await cart.items(db, cartId);
  const selected = rows.filter((row) => body.cart_item_ids.includes(row.id));
  if (selected.length !== body.cart_item_ids.length) {
    fail(409, "Giỏ đã thay đổi hoặc có dòng không thuộc giỏ của bạn");
  }
  let subtotal = 0n;
  for (const row of selected) {
    const product = await cart.lockProduct(db, row.product_id);
    if (!product) fail(409, "Dữ liệu sản phẩm không còn hợp lệ");
    subtotal += cents(product.sale_price) * BigInt(row.quantity);
  }
  const { coupon, discount } = await apply(db, { code: body.code, userId, subtotal });
  return { code: coupon.code, description: coupon.description,
    subtotal: money(subtotal), discount_amount: money(discount) };
});

const list = (page, limit) => model.list(page, limit);

const create = (body) => withTransaction(async (db) => {
  if (await model.lockByCode(db, body.code)) fail(409, "Mã giảm giá đã tồn tại");
  const id = await model.insert(db, body);
  return { id, code: body.code };
});

const edit = (id, body) => withTransaction(async (db) => {
  if (!await model.lockById(db, id)) fail(404, "Không tìm thấy mã giảm giá");
  await model.update(db, id, body);
  return { id };
});

module.exports = { apply, reapply, available, preview, list, create, edit };
