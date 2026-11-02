const assert = require("node:assert/strict");
const { test } = require("node:test");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const users = require("../src/models/userModel");
const categories = require("../src/models/categoryModel");
const brands = require("../src/models/brandModel");
const products = require("../src/models/productModel");
const productSearch = require("../src/models/productSearchModel");
const productService = require("../src/services/productService");
const validation = require("../src/utils/catalogValidation");

const startServer = (application) =>
  new Promise((resolve, reject) => {
    const server = application.listen(0, () => resolve(server));
    server.on("error", reject);
  });

test("catalog API separates public and management access", async () => {
  const secret = Buffer.alloc(32, "c").toString("hex");
  process.env.JWT_SECRET = secret;

  const original = {
    findById: users.findById,
    categoryList: categories.list,
    categoryFind: categories.find,
    categoryInsert: categories.insert,
    categoryUpdate: categories.update,
    categoryRemove: categories.remove,
    brandList: brands.listPublic,
    productList: products.list,
    productFind: products.find,
    productSearch: productSearch.search,
    save: productService.save,
    changeStatus: productService.changeStatus
  };
  const categoryRows = new Map([
    [1, { id: 1, name: "Nước hoa nam", slug: "nuoc-hoa-nam", status: "ACTIVE" }],
    [2, { id: 2, name: "Ẩn", slug: "an", status: "INACTIVE" }]
  ]);
  const productRows = new Map([
    [
      20,
      {
        id: 20,
        sku: "YAMI-TEST-01",
        status: "ACTIVE",
        stock_quantity: 0,
        thumbnail: "https://example.com/front.jpg",
        images: [
          {
            image_url: "https://example.com/front.jpg",
            is_primary: 1,
            display_order: 0
          }
        ]
      }
    ],
    [21, { id: 21, sku: "YAMI-HIDDEN-01", status: "INACTIVE", images: [] }]
  ]);
  let categoryListModes = [];
  let productListModes = [];
  let savedProduct;
  let changedStatus;
  const duplicateError = () => {
    const error = new Error("Duplicate entry");
    error.code = "ER_DUP_ENTRY";
    return error;
  };

  users.findById = async (id) => {
    if (id === 1 || id === 2) {
      return {
        id,
        role: id === 1 ? "MANAGER" : "CUSTOMER",
        status: "ACTIVE"
      };
    }
    return undefined;
  };
  categories.list = async (management = false) => {
    categoryListModes.push(management);
    return management
      ? [...categoryRows.values()]
      : [...categoryRows.values()].filter((item) => item.status === "ACTIVE");
  };
  categories.find = async (id) => categoryRows.get(id);
  categories.insert = async (data) => {
    if ([...categoryRows.values()].some((item) => item.slug === data.slug)) {
      throw duplicateError();
    }
    categoryRows.set(3, { id: 3, ...data, status: data.status });
    return 3;
  };
  categories.update = async (id, data) => {
    categoryRows.set(id, { id, ...data });
  };
  categories.remove = async (id) => {
    if (id === 1) {
      const error = new Error("Referenced category");
      error.code = "ER_ROW_IS_REFERENCED_2";
      throw error;
    }
    return categoryRows.has(id) ? 1 : 0;
  };
  brands.listPublic = async () => [
    { id: 8, name: "Yami Atelier", status: "ACTIVE" }
  ];
  products.list = async (management = false) => {
    productListModes.push(management);
    return management
      ? [...productRows.values()]
      : [...productRows.values()].filter((item) => item.status === "ACTIVE");
  };
  productSearch.search = async (query) => {
    const data = await products.list(false);
    return {
      data,
      pagination: {
        page: query.page,
        limit: query.limit,
        total: data.length,
        totalPages: data.length ? 1 : 0,
        hasNextPage: false,
        hasPreviousPage: false
      }
    };
  };
  products.find = async (id, management = false) => {
    const item = productRows.get(id);
    if (!item || (!management && item.status !== "ACTIVE")) {
      return null;
    }
    return item;
  };
  productService.save = async (data, id = null) => {
    savedProduct = { id: id ?? 22, ...data };
    productRows.set(savedProduct.id, savedProduct);
    return savedProduct;
  };
  productService.changeStatus = async (id, status) => {
    const item = productRows.get(id);
    if (!item) {
      const error = new Error("Not found");
      error.statusCode = 404;
      throw error;
    }
    changedStatus = status;
    const updated = { ...item, status };
    productRows.set(id, updated);
    return updated;
  };

  const managerToken = jwt.sign({}, secret, {
    algorithm: "HS256",
    subject: "1",
    expiresIn: "1h"
  });
  const customerToken = jwt.sign({}, secret, {
    algorithm: "HS256",
    subject: "2",
    expiresIn: "1h"
  });
  const server = await startServer(app);
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const request = (path, { token, ...options } = {}) =>
    fetch(`${baseUrl}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });
  const sendJson = (path, method, body, token) =>
    request(path, { method, body: JSON.stringify(body), token });

  try {
    const publicCategories = await request("/api/categories");
    assert.equal(publicCategories.status, 200);
    assert.deepEqual((await publicCategories.json()).data.map((item) => item.id), [1]);
    assert.deepEqual(categoryListModes, [false]);
    const managerPublicCategories = await request("/api/categories", {
      token: managerToken
    });
    assert.deepEqual(
      (await managerPublicCategories.json()).data.map((item) => item.id),
      [1]
    );
    assert.deepEqual(categoryListModes, [false, false]);
    const publicBrands = await request("/api/brands");
    assert.equal(publicBrands.status, 200);
    assert.equal((await publicBrands.json()).data[0].name, "Yami Atelier");

    const hiddenCategory = await request("/api/categories/2");
    assert.equal(hiddenCategory.status, 404);
    const activeCategory = await request("/api/categories/1");
    assert.equal(activeCategory.status, 200);

    assert.equal((await request("/api/categories", {
      method: "POST",
      body: JSON.stringify({
        name: "Mới",
        slug: "moi",
        status: "ACTIVE",
        display_order: 1
      })
    })).status, 401);
    assert.equal((await sendJson(
      "/api/categories",
      "POST",
      { name: "Mới", slug: "moi", status: "ACTIVE", display_order: 1 },
      customerToken
    )).status, 403);

    const createdCategory = await sendJson(
      "/api/categories",
      "POST",
      {
        name: "Nước hoa unisex",
        slug: "nuoc-hoa-unisex",
        status: "ACTIVE",
        display_order: 2
      },
      managerToken
    );
    assert.equal(createdCategory.status, 201);
    const duplicateCategory = await sendJson(
      "/api/categories",
      "POST",
      {
        name: "Bị trùng",
        slug: "nuoc-hoa-unisex",
        status: "ACTIVE",
        display_order: 2
      },
      managerToken
    );
    assert.equal(duplicateCategory.status, 409);

    const updatedCategory = await sendJson(
      "/api/categories/1",
      "PUT",
      {
        name: "Nước hoa nam",
        slug: "nuoc-hoa-nam",
        status: "ACTIVE",
        display_order: 0
      },
      managerToken
    );
    assert.equal(updatedCategory.status, 200);
    const referencedCategory = await request("/api/categories/1", {
      method: "DELETE",
      token: managerToken
    });
    assert.equal(referencedCategory.status, 409);
    const emptyCategory = await request("/api/categories/2", {
      method: "DELETE",
      token: managerToken
    });
    assert.equal(emptyCategory.status, 200);

    const publicProducts = await request("/api/products");
    assert.equal(publicProducts.status, 200);
    assert.deepEqual((await publicProducts.json()).data.map((item) => item.id), [20]);
    assert.deepEqual(productListModes, [false]);
    const managerPublicProducts = await request("/api/products", {
      token: managerToken
    });
    assert.deepEqual(
      (await managerPublicProducts.json()).data.map((item) => item.id),
      [20]
    );
    assert.deepEqual(productListModes, [false, false]);
    assert.equal((await request("/api/products/21")).status, 404);
    const publicProduct = await request("/api/products/20");
    assert.equal(publicProduct.status, 200);
    assert.equal((await publicProduct.json()).data.stock_quantity, 0);

    assert.equal((await request("/api/management/products")).status, 401);
    assert.equal((await request("/api/management/products", {
      token: customerToken
    })).status, 403);
    const managementList = await request("/api/management/products", {
      token: managerToken
    });
    assert.equal(managementList.status, 200);
    assert.equal((await managementList.json()).data.length, 2);
    assert.deepEqual(productListModes, [false, false, true]);
    const managementCategories = await request("/api/management/categories", {
      token: managerToken
    });
    assert.deepEqual(
      (await managementCategories.json()).data.map((item) => item.id),
      [1, 2, 3]
    );
    assert.equal((await request("/api/management/products/21", {
      token: managerToken
    })).status, 200);

    const invalidProduct = await sendJson(
      "/api/products",
      "POST",
      {
        category_id: 1,
        sku: "YAMI-TEST-02",
        name: "Sample",
        slug: "sample",
        original_price: "10.00",
        sale_price: "11.00",
        stock_quantity: 1,
        status: "ACTIVE",
        images: []
      },
      managerToken
    );
    assert.equal(invalidProduct.status, 400);

    const productBody = {
      category_id: 1,
      sku: "YAMI-TEST-02",
      name: "Nước hoa mẫu",
      slug: "nuoc-hoa-mau",
      original_price: "1000000.00",
      sale_price: "900000.00",
      stock_quantity: 4,
      status: "ACTIVE",
      images: ["https://example.com/front.jpg", "https://example.com/back.jpg"]
    };
    const createdProduct = await sendJson(
      "/api/products",
      "POST",
      productBody,
      managerToken
    );
    assert.equal(createdProduct.status, 201);
    assert.equal(savedProduct.images.length, 2);

    const updatedProduct = await sendJson(
      "/api/products/22",
      "PUT",
      productBody,
      managerToken
    );
    assert.equal(updatedProduct.status, 200);
    assert.equal(savedProduct.images.length, 2);

    const invalidPatch = await sendJson(
      "/api/products/22/status",
      "PATCH",
      { status: "ACTIVE", stock_quantity: 50 },
      managerToken
    );
    assert.equal(invalidPatch.status, 400);
    const changed = await sendJson(
      "/api/products/22/status",
      "PATCH",
      { status: "INACTIVE" },
      managerToken
    );
    assert.equal(changed.status, 200);
    assert.equal(changedStatus, "INACTIVE");
    assert.equal((await request("/api/products/22")).status, 404);
    assert.equal((await request("/api/management/products/22", {
      token: managerToken
    })).status, 200);

    const removed = await request("/api/products/20", {
      method: "DELETE",
      token: managerToken
    });
    assert.equal(removed.status, 200);
    assert.equal(changedStatus, "DISCONTINUED");

    assert.equal((await request("/api/not-a-route")).status, 404);
  } finally {
    Object.assign(users, { findById: original.findById });
    Object.assign(categories, {
      list: original.categoryList,
      find: original.categoryFind,
      insert: original.categoryInsert,
      update: original.categoryUpdate,
      remove: original.categoryRemove
    });
    brands.listPublic = original.brandList;
    Object.assign(products, {
      list: original.productList,
      find: original.productFind
    });
    productSearch.search = original.productSearch;
    Object.assign(productService, {
      save: original.save,
      changeStatus: original.changeStatus
    });
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("catalog validation rejects unsafe values and compares decimal prices exactly", () => {
  const base = {
    category_id: 1,
    sku: "YAMI-PRICE-01",
    name: "Perfume",
    slug: "perfume",
    original_price: "9999999999999.98",
    sale_price: "9999999999999.99",
    stock_quantity: 0,
    status: "ACTIVE",
    images: []
  };
  const validBase = { ...base, sale_price: "9999999999999.98" };
  assert.equal(
    validation.productBody({ ...validBase, brand_id: null }).brand_id,
    null
  );
  assert.equal(
    validation.productBody({ ...validBase, brand_id: 12 }).brand_id,
    12
  );
  assert.throws(
    () => validation.productBody({ ...validBase, brand_id: "12" }),
    { statusCode: 400 }
  );
  assert.throws(() => validation.productBody(base), { statusCode: 400 });
  assert.throws(
    () => validation.productBody({ ...base, original_price: -1 }),
    { statusCode: 400 }
  );
  assert.throws(
    () => validation.productBody({ ...base, stock_quantity: 1.5 }),
    { statusCode: 400 }
  );
  assert.throws(
    () =>
      validation.productBody({
        ...base,
        original_price: "100.00",
        sale_price: "90.00",
        images: ["javascript:alert(1)"]
      }),
    { statusCode: 400 }
  );
  assert.throws(
    () =>
      validation.productBody({
        ...base,
        original_price: "100.00",
        sale_price: "90.00",
        images: [
          "https://example.com/a.jpg",
          "https://example.com/a.jpg"
        ]
      }),
    { statusCode: 400 }
  );
});
