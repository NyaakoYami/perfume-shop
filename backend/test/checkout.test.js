const test = require("node:test");
const assert = require("node:assert/strict");
const { cents, money } = require("../src/utils/orderMoney");
const { cartBody, orderBody } = require("../src/utils/checkoutValidation");
const { review, page } = require("../src/utils/workflowValidation");
const { unavailable } = require("../src/services/cartService");

const order = {
  cart_item_ids: [1],
  recipient_name: "Nguyễn Văn A",
  recipient_phone: "0900000001",
  shipping_address: "12 Nguyễn Du, TP Hồ Chí Minh",
  shipping_method_id: 1,
  payment_method: "COD",
  note: "Gọi trước khi giao"
};

test("tính tiền bằng BigInt không sai số", () => {
  assert.equal(money(cents("0.10") * 3n), "0.30");
  assert.equal(money(cents("250000.00") * 2n + cents("30000.00")), "530000.00");
});

test("giỏ hàng chỉ nhận quantity number nguyên dương", () => {
  assert.deepEqual(cartBody({ product_id: 5, quantity: 2 }, true),
    { quantity: 2, product_id: 5 });
  for (const quantity of [0, -1, 1.5, "2"]) {
    assert.throws(() => cartBody({ quantity }), (e) => e.statusCode === 400);
  }
  assert.throws(() => cartBody({ product_id: "5", quantity: 1 }, true));
});

test("đơn hàng từ chối giá/user_id do client gửi", () => {
  assert.equal(orderBody(order).payment_method, "COD");
  assert.equal(orderBody({ ...order, payment_method: "SIMULATED" }).note, order.note);
  assert.throws(() => orderBody({ ...order, total_amount: "1.00" }));
  assert.throws(() => orderBody({ ...order, user_id: 2 }));
  assert.throws(() => orderBody({ ...order, cart_item_ids: [1, 1] }));
  assert.throws(() => orderBody({ ...order, recipient_phone: "123" }));
});

test("đánh giá rating 1-5 và phân trang tối đa 50", () => {
  assert.throws(() => review({ rating: 6, content: "x" }));
  assert.throws(() => review({ rating: "5", content: "x" }));
  assert.equal(review({ rating: 5, content: "Tốt" }).title, null);
  assert.throws(() => page({ limit: "51" }));
  assert.deepEqual(page({}), { page: 1, limit: 10 });
});

test("unavailable kiểm tra trạng thái và tồn kho", () => {
  const product = { status: "ACTIVE", category_status: "ACTIVE", stock_quantity: 2 };
  assert.equal(unavailable(product, 2), null);
  assert.equal(unavailable(product, 3), "Không đủ tồn kho");
  assert.equal(unavailable({ ...product, status: "INACTIVE" }, 1), "Sản phẩm không còn bán");
});
