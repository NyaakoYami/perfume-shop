// Lấy dữ liệu sản phẩm công khai của orchard.vn (WooCommerce Store API)
// và chuyển thành database/orchard-products.json cho seeder seed:orchard.
//
//   node scripts/fetchOrchard.js              tải từ orchard.vn (4 request, cách nhau 2 giây)
//   node scripts/fetchOrchard.js --from <dir> đọc các file page1.json... đã tải sẵn
//
// Ảnh không tải về: chỉ lưu URL gốc trên orchard.vn.
const fs = require("node:fs");
const path = require("node:path");

const API = "https://orchard.vn/wp-json/wc/store/v1/products";
const OUT = path.join(__dirname, "..", "database", "orchard-products.json");
const PER_PAGE = 100;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchAll = async () => {
  const items = [];
  for (let page = 1; ; page += 1) {
    const response = await fetch(`${API}?per_page=${PER_PAGE}&page=${page}`, {
      headers: { "User-Agent": "Mozilla/5.0 (student-project data fetch)" }
    });
    if (!response.ok) throw new Error(`Trang ${page}: HTTP ${response.status}`);
    const batch = await response.json();
    items.push(...batch);
    const totalPages = Number(response.headers.get("x-wp-totalpages") || page);
    console.log(`Đã tải trang ${page}/${totalPages}: ${batch.length} sản phẩm`);
    if (page >= totalPages || batch.length === 0) break;
    await sleep(2000);
  }
  return items;
};

const readLocal = (dir) => fs.readdirSync(dir)
  .filter((name) => /^page\d+\.json$/.test(name))
  .sort((a, b) => parseInt(a.slice(4), 10) - parseInt(b.slice(4), 10))
  .flatMap((name) => JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")));

const entities = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " ",
  ndash: "–", mdash: "—", hellip: "…", lsquo: "‘", rsquo: "’", ldquo: "“",
  rdquo: "”", laquo: "«", raquo: "»", deg: "°", times: "×", eacute: "é" };

const decode = (value) => String(value ?? "")
  .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
  .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
  .replace(/&([a-z]+);/gi, (match, name) => entities[name.toLowerCase()] ?? match);

// Mô tả của orchard.vn nhúng widget "sản phẩm gợi ý": một khối HTML theo sau là
// CSS và JS đã mất thẻ <style>/<script>. Cắt từ đầu widget đến dấu "});" cuối
// đoạn JS (dấu "});" ngay trước thẻ HTML kế tiếp hoặc hết chuỗi).
const WIDGET = '<div class="custom-product-display-container">';
const stripWidgets = (html) => {
  let out = String(html ?? "");
  for (let start = out.indexOf(WIDGET); start >= 0; start = out.indexOf(WIDGET)) {
    const tail = /\}\);\s*(?=<|$)/.exec(out.slice(start));
    out = out.slice(0, start) + (tail ? out.slice(start + tail.index + tail[0].length) : "");
  }
  return out;
};

const plainText = (html) => decode(stripWidgets(html)
  .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
  .replace(/<br\s*\/?>/gi, "\n")
  .replace(/<\/(p|h[1-6]|li|div|tr)>/gi, "\n")
  .replace(/<li[^>]*>/gi, "• ")
  .replace(/<[^>]+>/g, ""))
  .replace(/[ \t ]+/g, " ")
  .replace(/ *\n */g, "\n")
  .replace(/\n{3,}/g, "\n\n")
  .trim();

// Cắt ở ranh giới đoạn văn để không đứt giữa câu.
const clip = (text, max) => {
  if ([...text].length <= max) return text;
  const cut = [...text].slice(0, max - 1).join("");
  const end = Math.max(cut.lastIndexOf("\n\n"), cut.lastIndexOf(". "));
  return `${cut.slice(0, end > max * 0.5 ? end + 1 : cut.length).trim()}…`;
};

const toSlug = (value) => decodeURIComponent(value)
  .normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/đ/g, "d").replace(/Đ/g, "D")
  .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const attribute = (product, name) => (product.attributes
  .find((item) => item.name === name)?.terms ?? [])
  .map((term) => decode(term.name));

const categoryOf = (product) => {
  const slugs = product.categories.map((item) => item.slug);
  const names = product.categories.map((item) => decode(item.name));
  if (names.includes("Thương Hiệu Mỹ Phẩm") ||
    (!slugs.includes("nuoc-hoa") && !/chiết|mini|edp|edt|parfum/i.test(product.name))) {
    return "my-pham";
  }
  if (names.some((name) => /Nước hoa Mini|Nước Hoa Chiết/i.test(name)) ||
    /\b(Chiết|Mini)\b/i.test(decode(product.name))) return "mini-chiet";
  const genders = attribute(product, "Giới tính");
  const male = genders.includes("Nam") || names.includes("Nước Hoa Nam");
  const female = genders.includes("Nữ") || names.includes("Nước Hoa Nữ");
  if (genders.includes("Unisex") || names.includes("Nước Hoa Unisex") ||
    male === female) return "nuoc-hoa-unisex";
  return male ? "nuoc-hoa-nam" : "nuoc-hoa-nu";
};

const facts = [
  ["Thương hiệu", "Thương hiệu"], ["Xuất xứ", "Xuất xứ"],
  ["Năm phát hành", "Năm phát hành"], ["Nồng độ", "Nồng độ"],
  ["Giới tính", "Giới tính"], ["Nhóm hương", "Nhóm hương"],
  ["Phong cách", "Phong cách (Style)"], ["Dịp sử dụng", "Dịp sử dụng (Occasion)"],
  ["Nhà chế tác", "Nhà chế tác"]
];

const transform = (product) => {
  const factLines = facts
    .map(([label, name]) => [label, attribute(product, name).join(", ")])
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`);
  const body = plainText(product.description);
  const description = clip([factLines.join("\n"), body].filter(Boolean).join("\n\n"), 10000);

  const sale = Number(product.prices.price);
  const regular = Number(product.prices.regular_price) || sale;
  const images = [...new Set(product.images.map((image) => image.src))]
    .filter((src) => /^https?:\/\//.test(src) && src.length <= 500)
    .slice(0, 10);

  return {
    orchard_id: product.id,
    sku: `ORC-${product.id}`,
    name: decode(product.name).trim().slice(0, 255),
    slug: toSlug(product.slug) || `orchard-${product.id}`,
    category: categoryOf(product),
    brand: attribute(product, "Thương hiệu")[0]?.slice(0, 100) ?? null,
    short_description: clip(plainText(product.short_description), 500) || null,
    description: description || null,
    original_price: Math.max(regular, sale).toFixed(2),
    sale_price: sale.toFixed(2),
    in_stock: Boolean(product.is_in_stock),
    images,
    source_url: product.permalink
  };
};

const main = async () => {
  const fromIndex = process.argv.indexOf("--from");
  const raw = fromIndex > -1 ? readLocal(process.argv[fromIndex + 1]) : await fetchAll();
  const seen = new Set();
  const products = raw.filter((item) => !seen.has(item.id) && seen.add(item.id))
    .filter((item) => Number(item.prices?.price) > 0)
    .map(transform);

  // Slug phải duy nhất trong bảng products.
  const slugs = new Set();
  for (const item of products) {
    if (slugs.has(item.slug)) item.slug = `${item.slug}-${item.orchard_id}`;
    slugs.add(item.slug);
  }

  const output = {
    source: "https://orchard.vn",
    fetched_at: new Date().toISOString(),
    note: "Dữ liệu công khai từ orchard.vn, chỉ dùng cho đồ án học tập. Ảnh trỏ về máy chủ gốc.",
    products
  };
  fs.writeFileSync(OUT, `${JSON.stringify(output, null, 1)}\n`);
  const byCategory = products.reduce((acc, item) => ({
    ...acc, [item.category]: (acc[item.category] ?? 0) + 1 }), {});
  console.log(`Đã ghi ${products.length} sản phẩm vào ${OUT}`, byCategory);
};

main().catch((error) => {
  console.error("Lấy dữ liệu thất bại:", error.message);
  process.exitCode = 1;
});
