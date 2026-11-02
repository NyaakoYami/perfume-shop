const assert = require("node:assert/strict");
const { test } = require("node:test");
const pool = require("../src/config/database");
const categories = require("../src/models/categoryModel");
const brands = require("../src/models/brandModel");
const products = require("../src/models/productModel");
const productService = require("../src/services/productService");

test("product writes share one transaction and roll back image failures", async () => {
  const original = {
    getConnection: pool.getConnection,
    categoryFind: categories.find,
    brandFind: brands.find,
    lock: products.lock,
    insert: products.insert,
    update: products.update,
    replaceImages: products.replaceImages,
    find: products.find
  };
  const events = [];
  const db = {
    beginTransaction: async () => events.push("begin"),
    commit: async () => events.push("commit"),
    rollback: async () => events.push("rollback"),
    release: () => events.push("release")
  };
  const calls = [];
  let failOnImageWrite = false;
  let brandStatus = "ACTIVE";
  pool.getConnection = async () => db;
  categories.find = async (id, connection) => {
    calls.push(["category", connection]);
    return { id };
  };
  brands.find = async (id, connection) => {
    calls.push(["brand", connection]);
    return { id, status: brandStatus };
  };
  products.lock = async (id, connection) => {
    calls.push(["lock", connection]);
    return { id };
  };
  products.insert = async (data, connection) => {
    calls.push(["insert", connection]);
    return 17;
  };
  products.update = async (id, data, connection) => {
    calls.push(["update", connection]);
  };
  products.replaceImages = async (id, images, connection) => {
    calls.push(["images", connection]);
    if (failOnImageWrite) {
      throw new Error("Image insert failed");
    }
  };
  products.find = async (id, management, connection) => {
    calls.push(["find", connection]);
    return { id, images: [] };
  };

  const data = {
    category_id: 1,
    sku: "YAMI-TX-01",
    images: ["https://example.com/image.jpg"]
  };

  try {
    const saved = await productService.save(data);
    assert.equal(saved.id, 17);
    assert.equal(events.join(","), "begin,commit,release");
    assert.ok(calls.every(([, connection]) => connection === db));

    events.length = 0;
    calls.length = 0;
    const branded = await productService.save({ ...data, brand_id: 8 });
    assert.equal(branded.id, 17);
    assert.ok(calls.some(([name, connection]) => name === "brand" && connection === db));

    events.length = 0;
    calls.length = 0;
    failOnImageWrite = true;
    await assert.rejects(() => productService.save(data, 17), {
      message: "Image insert failed"
    });
    assert.equal(events.join(","), "begin,rollback,release");
    assert.ok(calls.every(([, connection]) => connection === db));

    events.length = 0;
    calls.length = 0;
    failOnImageWrite = false;
    brandStatus = "INACTIVE";
    await assert.rejects(() => productService.save({ ...data, brand_id: 8 }), {
      statusCode: 400
    });
    assert.equal(events.join(","), "begin,rollback,release");
    assert.equal(calls.some(([name]) => name === "insert"), false);
  } finally {
    Object.assign(pool, { getConnection: original.getConnection });
    Object.assign(categories, { find: original.categoryFind });
    Object.assign(brands, { find: original.brandFind });
    Object.assign(products, {
      lock: original.lock,
      insert: original.insert,
      update: original.update,
      replaceImages: original.replaceImages,
      find: original.find
    });
  }
});
