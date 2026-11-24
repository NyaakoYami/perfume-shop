const test = require("node:test");
const assert = require("node:assert/strict");
const { productBody, categoryBody, statusBody } = require("../src/utils/catalogValidation");

const product = {
  category_id: 1,
  sku: "TEST-01",
  name: "Nước hoa thử",
  slug: "nuoc-hoa-thu",
  original_price: "350000.00",
  sale_price: "300000.00",
  stock_quantity: 8,
  status: "ACTIVE",
  images: ["https://placehold.co/800x600/png?text=A"]
};

const bad = (body) => assert.throws(() => productBody(body),
  (error) => error.statusCode === 400);

test("sản phẩm hợp lệ, brand_id mặc định null", () => {
  const data = productBody(product);
  assert.equal(data.brand_id, null);
  assert.equal(data.short_description, null);
});

test("từ chối giá, tồn kho, ảnh và trường sai", () => {
  bad({ ...product, sale_price: "400000.00" });
  bad({ ...product, original_price: 350000 });
  bad({ ...product, original_price: "1e3" });
  bad({ ...product, stock_quantity: -1 });
  bad({ ...product, stock_quantity: 1.5 });
  bad({ ...product, images: ["javascript:alert(1)"] });
  bad({ ...product, images: ["https://a.vn/1.png", "https://a.vn/1.png"] });
  bad({ ...product, thumbnail: "https://a.vn/1.png" });
  bad({ ...product, brand_id: "1" });
});

test("danh mục yêu cầu slug hợp lệ", () => {
  assert.throws(() => categoryBody({ name: "A", slug: "Nuoc Hoa",
    status: "ACTIVE", display_order: 0 }), (e) => e.statusCode === 400);
});

test("PATCH trạng thái chỉ nhận status", () => {
  assert.equal(statusBody({ status: "INACTIVE" }), "INACTIVE");
  assert.throws(() => statusBody({ status: "ACTIVE", stock_quantity: 1 }));
});
