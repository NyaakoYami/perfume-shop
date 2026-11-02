const pool = require("../config/database");
const categories = require("../models/categoryModel");
const products = require("../models/productModel");
const withTransaction = require("../utils/withTransaction");
const { categoryBody, productBody } = require("../utils/catalogValidation");

const categorySeeds = [
  ["B5 Nước hoa nam", "b5-nuoc-hoa-nam", "ACTIVE"],
  ["B5 Nước hoa nữ", "b5-nuoc-hoa-nu", "ACTIVE"],
  ["B5 Nước hoa unisex", "b5-nuoc-hoa-unisex", "ACTIVE"],
  ["B5 Danh mục ẩn", "b5-danh-muc-an", "INACTIVE"]
];

const samples = [
  ["B5-MEN-01", "B5 Gỗ Tuyết Tùng", "b5-nuoc-hoa-nam", "B5 Yami Atelier", "5000000.00", "4500000.00", 5, "ACTIVE"],
  ["B5-MEN-02", "B5 Cam Bergamot", "b5-nuoc-hoa-nam", "B5 Maison Sillage", "7000000.00", "7000000.00", 0, "ACTIVE"],
  ["B5-MEN-03", "B5 Hổ Phách Đen", "b5-nuoc-hoa-nam", "B5 Yami Atelier", "10000000.00", "9000000.00", 8, "ACTIVE"],
  ["B5-MEN-04", "B5 Biển Xanh", "b5-nuoc-hoa-nam", "B5 Maison Sillage", "12000000.00", "11000000.00", 2, "ACTIVE"],
  ["B5-WOMEN-01", "B5 Hoa Nhài Trắng", "b5-nuoc-hoa-nu", "B5 Yami Atelier", "15000000.00", "14000000.00", 3, "ACTIVE"],
  ["B5-WOMEN-02", "B5 Hoa Hồng Mẫu Đơn", "b5-nuoc-hoa-nu", "B5 Maison Sillage", "20000000.00", "18000000.00", 0, "ACTIVE"],
  ["B5-WOMEN-03", "B5 Vani Mịn Màng", "b5-nuoc-hoa-nu", "B5 Yami Atelier", "18000000.00", "18000000.00", 7, "ACTIVE"],
  ["B5-WOMEN-04", "B5 Hoa Diên Vĩ", "b5-nuoc-hoa-nu", "B5 Maison Sillage", "25000000.00", "24000000.00", 4, "ACTIVE"],
  ["B5-UNISEX-01", "B5 Trà Xanh Tinh Khiết", "b5-nuoc-hoa-unisex", "B5 Yami Atelier", "300000.00", "250000.00", 20, "ACTIVE"],
  ["B5-UNISEX-02", "B5 Gỗ Đàn Hương", "b5-nuoc-hoa-unisex", "B5 Maison Sillage", "500000.00", "500000.00", 0, "ACTIVE"],
  ["B5-UNISEX-03", "B5 Xạ Hương Dịu Êm", "b5-nuoc-hoa-unisex", "B5 Yami Atelier", "1000000.00", "800000.00", 10, "ACTIVE"],
  ["B5-UNISEX-04", "B5 Hoa Cam Và Gỗ", "b5-nuoc-hoa-unisex", null, "800000.00", "800000.00", 6, "ACTIVE"],
  ["B5-HIDDEN-01", "B5 Hương Hoa Bí Mật", "b5-nuoc-hoa-unisex", "B5 Yami Atelier", "100000.00", "90000.00", 1, "INACTIVE"],
  ["B5-STOP-01", "B5 Hương Da Thuộc", "b5-nuoc-hoa-unisex", "B5 Maison Sillage", "100000.00", "90000.00", 1, "DISCONTINUED"],
  ["B5-HIDDENCAT-01", "B5 Nước hoa thuộc danh mục ẩn", "b5-danh-muc-an", "B5 Yami Atelier", "100000.00", "90000.00", 1, "ACTIVE"]
];

const seedSearch = async () => {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Không chạy seeder demo trên production");
    }

    const counts = await withTransaction(async (db) => {
      const categoryIds = new Map();
      const brandIds = new Map();
      const created = { categories: 0, brands: 0, products: 0 };

      for (const [index, [name, slug, status]] of categorySeeds.entries()) {
        const [rows] = await db.execute(
          "SELECT id FROM categories WHERE slug = ?",
          [slug]
        );
        let id = rows[0]?.id;
        if (!id) {
          id = await categories.insert(
            categoryBody({
              name,
              slug,
              status,
              display_order: index
            }),
            db
          );
          created.categories += 1;
        }
        categoryIds.set(slug, id);
      }

      for (const name of ["B5 Yami Atelier", "B5 Maison Sillage"]) {
        const [rows] = await db.execute(
          "SELECT id FROM brands WHERE name = ?",
          [name]
        );
        let id = rows[0]?.id;
        if (!id) {
          const [result] = await db.execute(
            "INSERT INTO brands (name, status) VALUES (?, 'ACTIVE')",
            [name]
          );
          id = result.insertId;
          created.brands += 1;
        }
        brandIds.set(name, id);
      }

      for (const [index, sample] of samples.entries()) {
        const [sku, name, category, brand, original, sale, stock, status] =
          sample;
        const [rows] = await db.execute(
          "SELECT id FROM products WHERE sku = ?",
          [sku]
        );
        if (rows.length) {
          continue;
        }

        const data = productBody({
          category_id: categoryIds.get(category),
          brand_id: brand === null ? null : brandIds.get(brand),
          sku,
          name,
          slug: sku.toLowerCase(),
          short_description: "Nước hoa tuyển chọn từ Yami Perfume",
          description:
            "Hương thơm lưu dấu cá tính, được tuyển chọn dành riêng cho Yami Perfume.",
          original_price: original,
          sale_price: sale,
          stock_quantity: stock,
          status,
          images: ["https://placehold.co/800x600/png"]
        });
        const id = await products.insert(data, db);
        await products.replaceImages(id, data.images, db);
        const day = String(index + 1).padStart(2, "0");
        await db.execute(
          "UPDATE products SET created_at = ? WHERE id = ?",
          [`2026-01-${day} 10:00:00`, id]
        );
        created.products += 1;
      }

      return created;
    });

    console.log("Seed bộ lọc thành công:", counts);
  } catch (error) {
    console.error("Seed thất bại:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

seedSearch();
