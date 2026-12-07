const pool = require("../config/database");
const categories = require("../models/categoryModel");
const products = require("../models/productModel");
const withTransaction = require("../utils/withTransaction");
const { categoryBody, productBody } = require("../utils/catalogValidation");
const data = require("../../database/orchard-products.json");

// Danh mục cửa hàng cho bộ dữ liệu orchard.vn (scripts/fetchOrchard.js).
const categorySeeds = [
  ["nuoc-hoa-nam", "Nước hoa nam", "Hương gỗ, cay và tươi mát cho phái mạnh."],
  ["nuoc-hoa-nu", "Nước hoa nữ", "Hương hoa, trái cây và vani cho phái đẹp."],
  ["nuoc-hoa-unisex", "Nước hoa unisex", "Mùi hương dùng chung cho cả nam và nữ."],
  ["mini-chiet", "Nước hoa mini & chiết", "Dung tích nhỏ để thử hoặc mang theo."],
  ["my-pham", "Mỹ phẩm chăm sóc da", "Dưỡng da và làm sạch từ Nhật Bản."]
];

// Store API không công bố số tồn kho, chỉ có còn hàng/hết hàng:
// gán một số cố định cho sản phẩm còn hàng để luồng giỏ hàng chạy được.
const IN_STOCK_QUANTITY = 20;

// --hide-demo: chuyển các sản phẩm mẫu (không phải ORC-) và danh mục mẫu
// sang INACTIVE để cửa hàng chỉ hiển thị dữ liệu orchard.vn. Không xóa bản ghi nào.
const hideDemo = process.argv.includes("--hide-demo");

// --refresh-text: ghi lại mô tả của sản phẩm ORC- đã có từ file JSON mới nhất
// (sau khi chạy lại fetch:orchard). Không đụng giá, tồn kho hay trạng thái.
const refreshText = process.argv.includes("--refresh-text");

const seedOrchard = async () => {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Không chạy seeder demo trên production");
    }

    const counts = await withTransaction(async (db) => {
      const created = { categories: 0, brands: 0, products: 0, hidden: 0, refreshed: 0 };
      const categoryIds = new Map();
      const brandIds = new Map();

      for (const [index, [slug, name, description]] of categorySeeds.entries()) {
        const [rows] = await db.execute(
          "SELECT id FROM categories WHERE slug = ?", [slug]
        );
        let id = rows[0]?.id;
        if (!id) {
          id = await categories.insert(categoryBody({
            name, slug, description, status: "ACTIVE", display_order: index
          }), db);
          created.categories += 1;
        } else {
          // Danh mục có sẵn từ seeder Buổi 04 chưa có mô tả: bổ sung, không ghi đè.
          await db.execute(
            "UPDATE categories SET description = ? WHERE id = ? AND description IS NULL",
            [description, id]
          );
        }
        categoryIds.set(slug, id);
      }

      for (const item of data.products) {
        const [existing] = await db.execute(
          "SELECT id FROM products WHERE sku = ?", [item.sku]
        );
        if (existing.length) {
          if (refreshText) {
            const [result] = await db.execute(
              `UPDATE products SET short_description = ?, description = ?
              WHERE id = ?`, [item.short_description, item.description, existing[0].id]
            );
            created.refreshed += result.changedRows;
          }
          continue;
        }

        let brandId = null;
        if (item.brand) {
          brandId = brandIds.get(item.brand);
          if (!brandId) {
            const [rows] = await db.execute(
              "SELECT id FROM brands WHERE name = ?", [item.brand]
            );
            brandId = rows[0]?.id;
            if (!brandId) {
              const [result] = await db.execute(
                "INSERT INTO brands (name, status) VALUES (?, 'ACTIVE')", [item.brand]
              );
              brandId = result.insertId;
              created.brands += 1;
            }
            brandIds.set(item.brand, brandId);
          }
        }

        const product = productBody({
          category_id: categoryIds.get(item.category),
          brand_id: brandId,
          sku: item.sku, name: item.name, slug: item.slug,
          short_description: item.short_description,
          description: item.description,
          original_price: item.original_price, sale_price: item.sale_price,
          stock_quantity: item.in_stock ? IN_STOCK_QUANTITY : 0,
          status: "ACTIVE", images: item.images
        });
        const id = await products.insert(product, db);
        await products.replaceImages(id, product.images, db);
        created.products += 1;
      }

      if (hideDemo) {
        const [result] = await db.execute(
          `UPDATE products SET status = 'INACTIVE'
          WHERE sku NOT LIKE 'ORC-%' AND status = 'ACTIVE'`
        );
        created.hidden = result.affectedRows;
        const slugs = categorySeeds.map(([slug]) => slug);
        const [hiddenCategories] = await db.query(
          `UPDATE categories SET status = 'INACTIVE'
          WHERE status = 'ACTIVE' AND (slug IS NULL OR slug NOT IN (?))`, [slugs]
        );
        created.hiddenCategories = hiddenCategories.affectedRows;
        const [hiddenBrands] = await db.execute(
          `UPDATE brands b SET b.status = 'INACTIVE' WHERE b.status = 'ACTIVE'
          AND NOT EXISTS (SELECT 1 FROM products p
            WHERE p.brand_id = b.id AND p.status = 'ACTIVE')`
        );
        created.hiddenBrands = hiddenBrands.affectedRows;
      }

      return created;
    });

    console.log("Seed orchard.vn thành công:", counts);
  } catch (error) {
    console.error("Seed thất bại:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

seedOrchard();
