// Buổi 13: chuyển giữa dữ liệu form sản phẩm (chuỗi) và body API.
// Kiểm tra giống backend (catalogValidation.productBody) để báo lỗi sớm.
const pricePattern = /^(0|[1-9]\d{0,12})(\.\d{1,2})?$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const emptyProduct = {
  name: "", slug: "", sku: "", category_id: "", brand_id: "", short_description: "",
  description: "", original_price: "", sale_price: "", stock_quantity: "0",
  status: "ACTIVE", images: []
};

const toForm = (product) => ({
  name: product.name, slug: product.slug ?? "", sku: product.sku,
  category_id: String(product.category_id), brand_id: product.brand_id ? String(product.brand_id) : "",
  short_description: product.short_description ?? "", description: product.description ?? "",
  original_price: String(product.original_price), sale_price: String(product.sale_price),
  stock_quantity: String(product.stock_quantity), status: product.status,
  images: product.images.map((image) => image.image_url)
});

const cents = (value) => {
  const [whole, decimal = ""] = value.split(".");
  return BigInt(whole) * 100n + BigInt(decimal.padEnd(2, "0"));
};

const length = (value) => [...value].length;

const buildProductBody = (form) => {
  const text = Object.fromEntries(Object.entries(form).map(([key, value]) =>
    [key, typeof value === "string" ? value.trim() : value]));
  const fail = (error) => ({ error });

  if (!text.name || length(text.name) > 255) return fail("Tên sản phẩm cần 1 đến 255 ký tự.");
  if (!slugPattern.test(text.slug) || length(text.slug) > 255) {
    return fail("Slug chỉ gồm chữ thường không dấu, số và dấu gạch nối.");
  }
  if (!text.sku || length(text.sku) > 50) return fail("SKU cần 1 đến 50 ký tự.");
  if (!text.category_id) return fail("Chọn danh mục.");
  if (!pricePattern.test(text.original_price) || !pricePattern.test(text.sale_price)) {
    return fail("Giá là số không âm, tối đa 2 số lẻ, dùng dấu chấm (vd. 350000.00).");
  }
  if (cents(text.sale_price) > cents(text.original_price)) return fail("Giá bán không được lớn hơn giá gốc.");
  if (!/^(0|[1-9]\d{0,9})$/.test(text.stock_quantity) || Number(text.stock_quantity) > 2147483647) {
    return fail("Tồn kho là số nguyên không âm.");
  }
  if (length(text.short_description) > 500) return fail("Mô tả ngắn tối đa 500 ký tự.");

  return { body: {
    category_id: Number(text.category_id),
    brand_id: text.brand_id ? Number(text.brand_id) : null,
    sku: text.sku, name: text.name, slug: text.slug,
    short_description: text.short_description || null,
    description: text.description || null,
    original_price: text.original_price, sale_price: text.sale_price,
    stock_quantity: Number(text.stock_quantity), status: text.status,
    images: form.images
  } };
};

export { emptyProduct, toForm, buildProductBody };
