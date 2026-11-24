const pool = require("../config/database");
const categories = require("../models/categoryModel");
const products = require("../models/productModel");
const withTransaction = require("../utils/withTransaction");
const { categoryBody, productBody } = require("../utils/catalogValidation");

const categorySeeds = [
  { name: "Nước hoa nam", slug: "nuoc-hoa-nam" },
  { name: "Nước hoa nữ", slug: "nuoc-hoa-nu" },
  { name: "Nước hoa unisex", slug: "nuoc-hoa-unisex" }
];

// 3 ACTIVE (1 hết hàng), 1 INACTIVE, 1 DISCONTINUED - cùng cấu trúc với Buổi 04.
const productSeeds = [
  { sku: "YAMI-MEN-01", name: "Hương Gỗ Đêm 100ml", slug: "huong-go-dem-100ml",
    category: "nuoc-hoa-nam", original: "1850000.00", sale: "1650000.00",
    stock: 12, status: "ACTIVE" },
  { sku: "YAMI-MEN-02", name: "Bergamot Sớm Mai 50ml", slug: "bergamot-som-mai-50ml",
    category: "nuoc-hoa-nam", original: "1420000.00", sale: "1420000.00",
    stock: 0, status: "ACTIVE" },
  { sku: "YAMI-WOMEN-01", name: "Hoa Trắng Thanh Lịch 75ml",
    slug: "hoa-trang-thanh-lich-75ml", category: "nuoc-hoa-nu",
    original: "2100000.00", sale: "1890000.00", stock: 5, status: "ACTIVE" },
  { sku: "YAMI-UNI-01", name: "Trà Và Gỗ 100ml", slug: "tra-va-go-100ml",
    category: "nuoc-hoa-unisex", original: "1680000.00", sale: "1550000.00",
    stock: 20, status: "INACTIVE" },
  { sku: "YAMI-UNI-02", name: "Hổ Phách Dịu Êm 50ml", slug: "ho-phach-diu-em-50ml",
    category: "nuoc-hoa-unisex", original: "1950000.00", sale: "1950000.00",
    stock: 10, status: "DISCONTINUED" }
];

const seedCatalog = async () => {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Không seed dữ liệu demo trên production");
    }

    const counts = await withTransaction(async (db) => {
      let categoryCount = 0;
      let productCount = 0;
      const categoryIds = new Map();

      for (const [index, item] of categorySeeds.entries()) {
        const [rows] = await db.execute(
          "SELECT id FROM categories WHERE slug = ?", [item.slug]
        );
        let id = rows[0]?.id;
        if (!id) {
          id = await categories.insert(categoryBody({
            ...item, status: "ACTIVE", display_order: index
          }), db);
          categoryCount += 1;
        }
        categoryIds.set(item.slug, id);
      }

      for (const item of productSeeds) {
        const [rows] = await db.execute(
          "SELECT id FROM products WHERE sku = ?", [item.sku]
        );
        if (rows.length) continue;

        const label = encodeURIComponent(item.name);
        const data = productBody({
          category_id: categoryIds.get(item.category),
          sku: item.sku, name: item.name, slug: item.slug,
          original_price: item.original, sale_price: item.sale,
          stock_quantity: item.stock, status: item.status,
          images: [
            `https://placehold.co/800x600/png?text=${label}`,
            `https://placehold.co/800x600/png?text=${label}+-+Hop`
          ]
        });
        const id = await products.insert(data, db);
        await products.replaceImages(id, data.images, db);
        productCount += 1;
      }

      return { categoryCount, productCount };
    });

    console.log("Seed danh mục và sản phẩm thành công:", counts);
  } catch (error) {
    console.error("Seed thất bại:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

seedCatalog();
