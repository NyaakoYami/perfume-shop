const categories = require("../models/categoryModel");
const products = require("../models/productModel");
const brands = require("../models/brandModel");
const withTransaction = require("../utils/withTransaction");
const { fail } = require("../utils/catalogHelpers");

const listPublic = () => products.list();

const listManagement = () => products.list(true);

const detail = async (id, management = false) => {
  const item = await products.find(id, management);
  if (!item) fail(404, "Không tìm thấy sản phẩm");
  return item;
};

const save = async (data, id = null) => withTransaction(async (db) => {
  const current = id === null ? null : await products.lock(id, db);
  if (id !== null && !current) fail(404, "Không tìm thấy sản phẩm");
  // Buổi 13: tồn kho đã đổi (vd. có đơn mới) kể từ lúc Manager mở form.
  if (current && data.expected_stock_quantity != null &&
    current.stock_quantity !== data.expected_stock_quantity) {
    fail(409, `Tồn kho đã thay đổi thành ${current.stock_quantity}, hãy tải lại sản phẩm trước khi lưu`);
  }
  if (!await categories.find(data.category_id, db)) {
    fail(400, "Danh mục không tồn tại");
  }
  if (data.brand_id !== null && data.brand_id !== undefined) {
    const brand = await brands.find(data.brand_id, db);
    if (!brand || brand.status !== "ACTIVE") {
      fail(400, "Thương hiệu không tồn tại hoặc không hoạt động");
    }
  }

  const productId = id ?? await products.insert(data, db);
  if (id !== null) await products.update(id, data, db);
  await products.replaceImages(productId, data.images, db);
  return products.find(productId, true, db);
});

const changeStatus = async (id, value) => withTransaction(async (db) => {
  if (!await products.lock(id, db)) fail(404, "Không tìm thấy sản phẩm");
  await products.setStatus(id, value, db);
  return products.find(id, true, db);
});

module.exports = { listPublic, listManagement, detail, save, changeStatus };
