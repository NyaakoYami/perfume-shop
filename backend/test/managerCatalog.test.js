// Buổi 13 - kiểm tra đầu vào khi Manager sửa sản phẩm và tải ảnh (không cần CSDL).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const sharp = require("sharp");
const { productUpdateBody } = require("../src/utils/catalogValidation");

const product = {
  category_id: 1,
  sku: "TEST-13",
  name: "Nước hoa thử buổi 13",
  slug: "nuoc-hoa-thu-buoi-13",
  original_price: "350000.00",
  sale_price: "300000.00",
  stock_quantity: 8,
  status: "ACTIVE",
  images: []
};

test("PUT nhận expected_stock_quantity và tách khỏi dữ liệu sản phẩm", () => {
  const data = productUpdateBody({ ...product, expected_stock_quantity: 5 });
  assert.equal(data.expected_stock_quantity, 5);
  assert.equal(data.stock_quantity, 8);
});

test("PUT không gửi expected_stock_quantity thì bỏ qua đối chiếu", () => {
  assert.equal(productUpdateBody(product).expected_stock_quantity, null);
});

test("expected_stock_quantity sai kiểu trả 400", () => {
  for (const value of ["5", -1, 1.5, null]) {
    assert.throws(() => productUpdateBody({ ...product, expected_stock_quantity: value }),
      (error) => error.statusCode === 400);
  }
});

test("PUT vẫn từ chối trường lạ và body không phải object", () => {
  assert.throws(() => productUpdateBody({ ...product, thumbnail: "x" }),
    (error) => error.statusCode === 400);
  assert.throws(() => productUpdateBody([]), (error) => error.statusCode === 400);
});

test.describe("lưu ảnh tải lên", () => {
  let dir;
  let uploads;

  test.before(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), "yami-upload-"));
    process.env.UPLOAD_DIR = dir;
    process.env.UPLOAD_PUBLIC_BASE_URL = "http://localhost:3000/";
    uploads = require("../src/services/uploadService");
  });

  test.after(async () => {
    await fs.rm(dir, { recursive: true, force: true });
  });

  test("ảnh PNG được chuyển sang WebP và trả URL công khai", async () => {
    const png = await sharp({ create: { width: 2400, height: 1200, channels: 3,
      background: "#305a4a" } }).png().toBuffer();
    const result = await uploads.saveProductImage(png);

    assert.match(result.url, /^http:\/\/localhost:3000\/uploads\/products\/[0-9a-f-]{36}\.webp$/);
    const saved = path.join(dir, "products", path.basename(result.url));
    const meta = await sharp(await fs.readFile(saved)).metadata();
    assert.equal(meta.format, "webp");
    assert.ok(meta.width <= 1600 && meta.height <= 1600);
  });

  test("tệp không phải ảnh trả 400", async () => {
    await assert.rejects(uploads.saveProductImage(Buffer.from("<svg onload=alert(1)>")),
      (error) => error.statusCode === 400);
  });
});
