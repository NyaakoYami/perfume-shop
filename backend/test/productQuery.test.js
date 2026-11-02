const assert = require("node:assert/strict");
const { test } = require("node:test");
const app = require("../src/app");
const productSearch = require("../src/models/productSearchModel");
const { parseProductQuery } = require("../src/utils/productQuery");

const startServer = (application) =>
  new Promise((resolve, reject) => {
    const server = application.listen(0, () => resolve(server));
    server.on("error", reject);
  });

test("product query parser applies defaults and validates all supported filters", () => {
  assert.deepEqual(parseProductQuery({}), {
    search: "",
    sort: "newest",
    minPrice: undefined,
    maxPrice: undefined,
    page: 1,
    limit: 12,
    offset: 0,
    category: undefined,
    brand: undefined,
    inStock: undefined,
    onSale: undefined
  });
  assert.deepEqual(
    parseProductQuery({
      search: "  Yami  ",
      category: "12",
      brand: "3",
      minPrice: "0",
      maxPrice: "9999999999999.99",
      inStock: "0",
      onSale: "1",
      sort: "price_desc",
      page: "4",
      limit: "25"
    }),
    {
      search: "Yami",
      sort: "price_desc",
      minPrice: "0",
      maxPrice: "9999999999999.99",
      page: 4,
      limit: 25,
      offset: 75,
      category: 12,
      brand: 3,
      inStock: false,
      onSale: true
    }
  );
  assert.equal(parseProductQuery({ search: "   " }).search, "");

  const invalidQueries = [
    { page: "" },
    { page: "0" },
    { page: "1000001" },
    { page: "1.5" },
    { limit: "101" },
    { limit: "" },
    { category: "0" },
    { brand: "abc" },
    { minPrice: "" },
    { minPrice: "-1" },
    { maxPrice: "1e3" },
    { minPrice: "1.001" },
    { minPrice: "100", maxPrice: "99.99" },
    { inStock: "true" },
    { onSale: "yes" },
    { sort: "toString" },
    { sort: "price_asc; DROP TABLE products" },
    { status: "INACTIVE" },
    { offset: "5" },
    { search: "a".repeat(101) },
    { category: ["1", "2"] },
    { brand: { id: "1" } },
    { limit: ["5"] }
  ];

  for (const query of invalidQueries) {
    assert.throws(() => parseProductQuery(query), {
      statusCode: 400
    });
  }
});

test("GET products returns search pagination and rejects malformed query values", async () => {
  const originalSearch = productSearch.search;
  const receivedQueries = [];
  productSearch.search = async (query) => {
    receivedQueries.push(query);
    return {
      data: [],
      pagination: {
        page: query.page,
        limit: query.limit,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false
      }
    };
  };
  const server = await startServer(app);
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const defaults = await fetch(`${baseUrl}/api/products`);
    assert.equal(defaults.status, 200);
    assert.deepEqual(await defaults.json(), {
      success: true,
      data: [],
      pagination: {
        page: 1,
        limit: 12,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false
      }
    });

    const filtered = await fetch(
      `${baseUrl}/api/products?search=50%25&minPrice=0&inStock=1&sort=price_asc&page=2&limit=5`
    );
    assert.equal(filtered.status, 200);
    assert.equal((await filtered.json()).pagination.page, 2);
    assert.equal(receivedQueries[1].search, "50%");
    assert.equal(receivedQueries[1].minPrice, "0");
    assert.equal(receivedQueries[1].inStock, true);
    assert.equal(receivedQueries[1].offset, 5);

    for (const query of [
      "page=0",
      "limit=",
      "brand=1&brand=2",
      "sort=toString",
      "status=ACTIVE"
    ]) {
      const response = await fetch(`${baseUrl}/api/products?${query}`);
      assert.equal(response.status, 400, query);
      assert.equal((await response.json()).success, false);
    }
  } finally {
    productSearch.search = originalSearch;
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test("product search uses escaped filters and one snapshot for count and page", async () => {
  const pool = require("../src/config/database");
  const originalGetConnection = pool.getConnection;
  const calls = [];
  const events = [];
  let totalRecords = 13;
  let failPageQuery = false;
  const connection = {
    query: async (...args) => {
      calls.push(["query", ...args]);
    },
    beginTransaction: async () => events.push("begin"),
    execute: async (sql, params) => {
      calls.push(["execute", sql, params]);
      if (sql.includes("COUNT(*)")) {
        return [[{ total: String(totalRecords) }]];
      }
      if (failPageQuery) {
        throw new Error("Page query failed");
      }
      const offset = Number(params.at(-1));
      return [
        offset < totalRecords ? [{ id: 8, sale_price: "4500000.00" }] : []
      ];
    },
    commit: async () => events.push("commit"),
    rollback: async () => events.push("rollback"),
    release: () => events.push("release")
  };
  pool.getConnection = async () => connection;

  try {
    const query = parseProductQuery({
      search: "50%_!",
      category: "2",
      brand: "7",
      minPrice: "0",
      maxPrice: "4500000.00",
      inStock: "1",
      onSale: "0",
      sort: "price_asc",
      page: "2",
      limit: "5"
    });
    const result = await productSearch.search(query);
    assert.equal(result.data.length, 1);
    assert.deepEqual(result.pagination, {
      page: 2,
      limit: 5,
      total: 13,
      totalPages: 3,
      hasNextPage: true,
      hasPreviousPage: true
    });
    assert.deepEqual(events, ["begin", "commit", "release"]);
    assert.match(calls[0][1], /REPEATABLE READ/);
    const countCall = calls.find((call) => call[0] === "execute" && call[1].includes("COUNT(*)"));
    const pageCall = calls.find((call) => call[0] === "execute" && call[1].includes("ORDER BY"));
    assert.ok(countCall);
    assert.ok(pageCall);
    assert.match(countCall[1], /p\.status = 'ACTIVE'/);
    assert.match(countCall[1], /c\.status = 'ACTIVE'/);
    assert.match(countCall[1], /p\.name LIKE \? ESCAPE '!'/);
    assert.match(countCall[1], /p\.sku LIKE \? ESCAPE '!'/);
    assert.match(pageCall[1], /LEFT JOIN brands/);
    assert.doesNotMatch(pageCall[1], /JOIN product_images/);
    assert.match(pageCall[1], /ORDER BY p\.sale_price ASC, p\.id ASC/);
    assert.deepEqual(countCall[2], pageCall[2].slice(0, -2));
    assert.deepEqual(pageCall[2].slice(-2), ["5", "5"]);
    assert.equal(countCall[2][0], "%50!%!_!!%");
    assert.equal(countCall[2][1], "%50!%!_!!%");
    assert.ok(countCall[2].includes("4500000.00"));
    assert.deepEqual(events, ["begin", "commit", "release"]);

    calls.length = 0;
    events.length = 0;
    const outOfRange = await productSearch.search(
      parseProductQuery({ search: "B5", page: "999", limit: "5" })
    );
    assert.deepEqual(outOfRange, {
      data: [],
      pagination: {
        page: 999,
        limit: 5,
        total: 13,
        totalPages: 3,
        hasNextPage: false,
        hasPreviousPage: false
      }
    });
    assert.deepEqual(events, ["begin", "commit", "release"]);

    events.length = 0;
    failPageQuery = true;
    await assert.rejects(
      () => productSearch.search(parseProductQuery({})),
      { message: "Page query failed" }
    );
    assert.deepEqual(events, ["begin", "rollback", "release"]);
  } finally {
    pool.getConnection = originalGetConnection;
  }
});
