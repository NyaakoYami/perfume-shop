const bcrypt = require("bcrypt");
const pool = require("../config/database");
const withTransaction = require("../utils/withTransaction");

// Đánh giá mẫu cho bộ sản phẩm YP-. Mỗi đánh giá phải gắn với một dòng đơn hàng
// đã mua (reviews.order_item_id), nên seeder tạo kèm đơn COMPLETED mã DG-<sản phẩm>-<n>.
// Mọi lựa chọn đều sinh từ id sản phẩm: chạy lại cho cùng kết quả và không tạo trùng.
const demoPassword = "Demo@123";

const reviewers = [
  "Nguyễn Thu Hà", "Trần Minh Khang", "Lê Ngọc Ánh", "Phạm Quốc Bảo", "Hoàng Mai Linh",
  "Võ Thanh Tùng", "Đặng Khánh Vy", "Bùi Gia Huy", "Đỗ Phương Thảo", "Huỳnh Đức Anh",
  "Ngô Bảo Trân", "Dương Hoàng Nam", "Lý Thanh Trúc", "Phan Nhật Minh", "Vũ Hải Yến",
  "Trịnh Tuấn Kiệt", "Mai Diệu Linh", "Tạ Quang Vinh", "Hồ Thảo Nguyên", "Lâm Khôi Nguyên",
  "Châu Mỹ Duyên", "Cao Thành Đạt", "Kiều Anh Thư", "Quách Văn Phúc"
];

const cities = [
  "Quận 1, TP. Hồ Chí Minh", "Quận Cầu Giấy, Hà Nội", "Quận Hải Châu, Đà Nẵng",
  "Quận Bình Thạnh, TP. Hồ Chí Minh", "Quận Ba Đình, Hà Nội", "TP. Biên Hòa, Đồng Nai",
  "Quận Ninh Kiều, Cần Thơ", "TP. Thủ Đức, TP. Hồ Chí Minh"
];

// Câu theo điểm số; {name} là tên sản phẩm rút gọn, {note} lấy từ nhóm hương nếu có.
const titles = {
  5: ["Rất đáng tiền", "Mùi thơm sang, lưu hương lâu", "Sẽ mua lại", "Quà tặng ưng ý",
    "Chuẩn chính hãng", "Thơm hơn mong đợi", "Mùi yêu thích của mình"],
  4: ["Thơm, đáng thử", "Hài lòng", "Mùi dễ chịu", "Ổn trong tầm giá", "Đóng gói cẩn thận"],
  3: ["Tạm ổn", "Mùi hợp người thích ngọt", "Lưu hương chưa lâu như mong đợi"]
};

const openers = {
  5: ["Mua {name} làm quà Giáng sinh, người nhận thích lắm.",
    "Đây là lần thứ hai mình mua {name}.",
    "Xịt thử {name} một lần là mê luôn.",
    "Mình dùng {name} đi làm mỗi ngày, ai ngồi gần cũng khen.",
    "Đã ngửi {name} ở trung tâm thương mại, mua ở đây giá tốt hơn hẳn."],
  4: ["Mình mua {name} sau khi đọc nhiều đánh giá.",
    "{name} thơm, đúng mô tả.",
    "Mua {name} dịp sale nên rất hời.",
    "Lần đầu dùng {name}, ấn tượng khá tốt."],
  3: ["{name} thơm nhưng hơi khác mình tưởng tượng.",
    "Mùi {name} ổn, có điều không hợp gu mình lắm."]
};

const middles = {
  5: ["Mở đầu tươi, càng về sau càng ấm và quyến rũ{note}.",
    "Lưu hương trên da khoảng 7 đến 8 tiếng, trên áo còn lâu hơn.",
    "Độ tỏa vừa phải, không bị gắt, dùng trong văn phòng rất hợp{note}.",
    "Mùi có chiều sâu, đúng chất hàng hiệu{note}."],
  4: ["Lưu hương tầm 5 đến 6 tiếng, độ tỏa vừa đủ.",
    "Mùi dễ dùng, hợp nhiều dịp{note}.",
    "Mở đầu hơi nồng nhưng khoảng 15 phút sau thì rất dễ chịu."],
  3: ["Lưu hương khoảng 3 đến 4 tiếng, phải xịt lại buổi chiều.",
    "Mùi hơi ngọt so với khẩu vị của mình{note}."]
};

const closers = {
  5: ["Giao hàng nhanh, hộp bọc kỹ, có cả túi quà.", "Shop tư vấn nhiệt tình, sẽ ủng hộ tiếp.",
    "Tem và mã vạch đầy đủ, yên tâm.", "Rất đáng để thêm vào tủ nước hoa."],
  4: ["Giao hàng đúng hẹn.", "Nếu giá giảm thêm chút nữa thì hoàn hảo.", "Sẽ cân nhắc mua chai lớn."],
  3: ["Giao hàng nhanh, đóng gói ổn.", "Phù hợp để thử trước khi mua chai lớn."]
};

const skincare = {
  5: ["Dùng {name} được hai tuần, da mềm và mịn hơn thấy rõ.",
    "Kết cấu nhẹ, thấm nhanh, không bết dính. Sẽ mua lại {name}."],
  4: ["{name} dịu nhẹ, không gây kích ứng với da nhạy cảm của mình."],
  3: ["{name} dùng ổn nhưng cần thêm thời gian để thấy hiệu quả."]
};

// mulberry32: PRNG nhỏ, có hạt giống, để mỗi sản phẩm luôn sinh cùng dữ liệu.
const prng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (rand, list) => list[Math.floor(rand() * list.length)];

const shortName = (name) => name
  .replace(/\b(EDP|EDT|EDC|Parfum|Eau de (Parfum|Toilette)|Intense)\b.*$/i, "")
  .replace(/(\s+(Extrait|Eau|De|Le|La|Elixir|-))+\s*$/i, "")
  .replace(/\s+/g, " ").trim() || name;

const scentNote = (description) => {
  const line = /Nhóm hương:\s*([^\n]+)/.exec(description || "");
  return line ? `, đúng kiểu ${line[1].split(",")[0].trim().toLowerCase()}` : "";
};

const ratingFor = (rand) => {
  const roll = rand();
  return roll < 0.62 ? 5 : roll < 0.92 ? 4 : 3;
};

const reviewText = (rand, product, rating) => {
  const name = shortName(product.name);
  const fill = (text) => text.replace("{name}", name).replace("{note}", scentNote(product.description));
  if (product.category_slug === "my-pham") {
    return { title: pick(rand, titles[rating]), content: fill(pick(rand, skincare[rating])) };
  }
  return {
    title: pick(rand, titles[rating]),
    content: [pick(rand, openers[rating]), pick(rand, middles[rating]), pick(rand, closers[rating])]
      .map(fill).join(" ")
  };
};

const ensureReviewers = async (db) => {
  const [roles] = await db.execute("SELECT id FROM roles WHERE name = 'CUSTOMER'");
  if (!roles[0]) throw new Error("Thiếu vai trò CUSTOMER, chạy npm run seed trước");
  const passwordHash = await bcrypt.hash(demoPassword, 12);
  const users = [];
  let created = 0;
  for (const [index, fullName] of reviewers.entries()) {
    const number = String(index + 1).padStart(2, "0");
    const email = `reviewer${number}@example.com`;
    const [rows] = await db.execute("SELECT id FROM users WHERE email = ?", [email]);
    let id = rows[0]?.id;
    if (!id) {
      const [result] = await db.execute(`INSERT INTO users
        (role_id, full_name, email, phone, password_hash, status)
        VALUES (?, ?, ?, ?, ?, 'ACTIVE')`,
      [roles[0].id, fullName, email, `09100000${number}`, passwordHash]);
      id = result.insertId;
      created += 1;
    }
    users.push({ id, fullName, phone: `09100000${number}` });
  }
  return { users, created };
};

const seed = async () => {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Không chạy dữ liệu demo trên production");
    }

    const counts = await withTransaction(async (db) => {
      const { users, created: usersCreated } = await ensureReviewers(db);
      const [[shipping]] = await db.execute(
        "SELECT id, base_fee FROM shipping_methods WHERE status = 'ACTIVE' ORDER BY id LIMIT 1");
      const [[payment]] = await db.execute(
        "SELECT id FROM payment_methods WHERE code = 'COD'");
      if (!shipping || !payment) throw new Error("Thiếu phương thức giao hàng/thanh toán, chạy npm run seed:checkout trước");

      const [products] = await db.execute(`SELECT p.id, p.name, p.sale_price, p.description,
        c.slug AS category_slug FROM products p JOIN categories c ON c.id = p.category_id
        WHERE p.status = 'ACTIVE' AND p.sku LIKE 'YP-%' ORDER BY p.id`);

      let reviews = 0;
      for (const product of products) {
        const rand = prng(product.id * 7919);
        const total = 3 + Math.floor(rand() * 6);
        const start = Math.floor(rand() * users.length);
        for (let n = 1; n <= total; n += 1) {
          const user = users[(start + n * 5) % users.length];
          const rating = ratingFor(rand);
          const text = reviewText(rand, product, rating);
          const daysAgo = 3 + Math.floor(rand() * 150);
          const code = `DG-${product.id}-${n}`;

          const [existing] = await db.execute("SELECT id FROM orders WHERE order_code = ?", [code]);
          if (existing.length) continue;

          const price = Number(product.sale_price);
          const fee = Number(shipping.base_fee);
          const [order] = await db.execute(`INSERT INTO orders (order_code, user_id,
            recipient_name, recipient_phone, shipping_address, shipping_method_id,
            subtotal, shipping_fee, discount_amount, total_amount, payment_method_id,
            payment_status, order_status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 'PAID', 'COMPLETED',
              NOW() - INTERVAL ? DAY, NOW() - INTERVAL ? DAY)`,
          [code, user.id, user.fullName, user.phone, pick(rand, cities), shipping.id,
            price, fee, price + fee, payment.id, String(daysAgo + 4), String(daysAgo)]);
          await db.execute(`INSERT INTO order_status_histories
            (order_id, old_status, new_status, note, created_at)
            VALUES (?, NULL, 'COMPLETED', 'Đơn mẫu cho đánh giá', NOW() - INTERVAL ? DAY)`,
          [order.insertId, String(daysAgo)]);
          const [item] = await db.execute(`INSERT INTO order_items (order_id, product_id,
            product_name, unit_price, quantity, total_price) VALUES (?, ?, ?, ?, 1, ?)`,
          [order.insertId, product.id, product.name, price, price]);
          await db.execute(`INSERT INTO reviews (user_id, product_id, order_item_id,
            rating, title, content, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, NOW() - INTERVAL ? DAY, NOW() - INTERVAL ? DAY)`,
          [user.id, product.id, item.insertId, rating, text.title, text.content,
            String(daysAgo - 1), String(daysAgo - 1)]);
          reviews += 1;
        }
      }
      return { users: usersCreated, reviews };
    });

    console.log("Seed đánh giá thành công:", counts);
  } catch (error) {
    console.error("Seed thất bại:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

seed();
