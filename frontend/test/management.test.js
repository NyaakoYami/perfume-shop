// Buổi 13-15 - util thuần của khu vực quản lý: đọc bộ lọc URL, form sản phẩm, quy tắc đơn.
import test from "node:test";
import assert from "node:assert/strict";
import { readOrderFilters, readProductFilters, readUserFilters } from "../src/utils/managementQuery.js";
import { buildProductBody, toForm } from "../src/utils/productForm.js";
import { canCollectCod, nextStepBlocker, slugify } from "../src/utils/managementDisplay.js";

const params = (text) => new URLSearchParams(text);
const fails = (fn, pattern) => assert.throws(fn, pattern);

test("bộ lọc đơn: bỏ ô trống, giữ đúng thứ tự, kiểm tra ngày", () => {
  assert.equal(readOrderFilters(params("q=+YP+&status=&payment=PAID&page=2")).toString(),
    "q=YP&payment=PAID&page=2");
  fails(() => readOrderFilters(params("from=2026-02-30")), /Ngày bắt đầu/);
  fails(() => readOrderFilters(params("from=2026-12-31&to=2026-12-01")), /không được sau/);
  fails(() => readOrderFilters(params("status=SHIPPED")), /Trạng thái đơn/);
  fails(() => readOrderFilters(params("sort=id")), /không hỗ trợ/);
  fails(() => readOrderFilters(params("q=a&q=b")), /bị lặp/);
});

test("bộ lọc người dùng và sản phẩm", () => {
  assert.equal(readUserFilters(params("role=MANAGER&status=LOCKED")).toString(), "role=MANAGER&status=LOCKED");
  fails(() => readUserFilters(params("role=GUEST")), /Vai trò/);
  assert.equal(readProductFilters(params("status=OUT")).toString(), "status=OUT");
  fails(() => readProductFilters(params("page=0")), /Trang/);
});

const form = { name: " Nước hoa thử ", slug: "nuoc-hoa-thu", sku: "T-01", category_id: "2",
  brand_id: "", short_description: "", description: "", original_price: "350000.00",
  sale_price: "300000", stock_quantity: "8", status: "ACTIVE", images: ["https://a.vn/1.webp"] };

test("form sản phẩm tạo body đúng kiểu backend yêu cầu", () => {
  const { body, error } = buildProductBody(form);
  assert.equal(error, undefined);
  assert.deepEqual(body, { category_id: 2, brand_id: null, sku: "T-01", name: "Nước hoa thử",
    slug: "nuoc-hoa-thu", short_description: null, description: null, original_price: "350000.00",
    sale_price: "300000", stock_quantity: 8, status: "ACTIVE", images: ["https://a.vn/1.webp"] });
});

test("form sản phẩm báo lỗi giá, slug, tồn kho", () => {
  assert.match(buildProductBody({ ...form, sale_price: "400000" }).error, /Giá bán/);
  assert.match(buildProductBody({ ...form, original_price: "1e3" }).error, /Giá là số/);
  assert.match(buildProductBody({ ...form, slug: "Nuoc Hoa" }).error, /Slug/);
  assert.match(buildProductBody({ ...form, stock_quantity: "-1" }).error, /Tồn kho/);
  assert.match(buildProductBody({ ...form, category_id: "" }).error, /danh mục/);
});

test("toForm đọc lại sản phẩm từ API", () => {
  const data = toForm({ name: "A", slug: null, sku: "S", category_id: 1, brand_id: null,
    short_description: null, description: null, original_price: "1.00", sale_price: "1.00",
    stock_quantity: 0, status: "INACTIVE", images: [{ image_url: "https://a.vn/x.webp" }] });
  assert.equal(data.brand_id, "");
  assert.equal(data.stock_quantity, "0");
  assert.deepEqual(data.images, ["https://a.vn/x.webp"]);
});

test("slug tiếng Việt", () => {
  assert.equal(slugify("Nước hoa Đêm Giáng sinh 50ml!"), "nuoc-hoa-dem-giang-sinh-50ml");
});

test("quy tắc chuyển bước khớp backend", () => {
  const order = (patch) => ({ order_status: "PENDING_CONFIRMATION", payment_method: "COD",
    payment_status: "UNPAID", ...patch });
  assert.equal(nextStepBlocker(order(), "ADMIN"), "");
  assert.match(nextStepBlocker(order(), "MANAGER"), /cần Admin xác nhận/);
  assert.equal(nextStepBlocker(order({ order_status: "CONFIRMED" }), "MANAGER"), "");
  assert.match(nextStepBlocker(order({ order_status: "DELIVERED" })), /thu tiền COD/);
  assert.equal(nextStepBlocker(order({ order_status: "DELIVERED", payment_status: "PAID" })), "");
  assert.match(nextStepBlocker(order({ payment_method: "SIMULATED" })), /chưa được thanh toán/);
  assert.match(nextStepBlocker(order({ order_status: "CANCELLED" })), /không còn bước/);
  assert.equal(canCollectCod(order({ order_status: "DELIVERED" })), true);
  assert.equal(canCollectCod(order({ order_status: "SHIPPING" })), false);
});
