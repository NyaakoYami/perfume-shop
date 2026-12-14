const { fail } = require("./catalogHelpers");
const { object } = require("./workflowValidation");
const { code } = require("./couponValidation");

// PUT /management/orders/:id/items
// items: danh sách đầy đủ các dòng sau khi sửa (số lượng mới, thêm, bớt sản phẩm).
// coupon_code: bỏ trống = giữ mã hiện tại, null = gỡ mã, chuỗi = áp mã khác.
const orderEditBody = (body) => {
  object(body, ["items", "coupon_code"], ["items"]);
  const items = body.items;
  if (!Array.isArray(items) || items.length < 1 || items.length > 50) {
    fail(400, "Đơn phải có từ 1 đến 50 dòng sản phẩm");
  }
  items.forEach((item) => {
    object(item, ["product_id", "quantity"]);
    if (!Number.isInteger(item.product_id) || item.product_id < 1 ||
      item.product_id > 2147483647) fail(400, "product_id không hợp lệ");
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 1000) {
      fail(400, "Số lượng mỗi dòng từ 1 đến 1000");
    }
  });
  if (new Set(items.map((item) => item.product_id)).size !== items.length) {
    fail(400, "Mỗi sản phẩm chỉ xuất hiện một dòng");
  }
  return {
    items: items.map(({ product_id, quantity }) => ({ product_id, quantity })),
    ...(body.coupon_code === undefined ? {}
      : { coupon_code: body.coupon_code === null ? null : code(body.coupon_code) })
  };
};

module.exports = { orderEditBody };
