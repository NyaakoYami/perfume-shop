const sorts = ["newest", "price_asc", "price_desc", "name_asc", "name_desc"];
const fields = ["search", "category", "minPrice", "maxPrice", "sort", "page"];
const pricePattern = /^(0|[1-9]\d{0,12})(\.\d{1,2})?$/;

const cents = (value) => {
  const [whole, decimal = ""] = value.split(".");
  return BigInt(whole) * 100n + BigInt(decimal.padEnd(2, "0"));
};

const readQuery = (params) => {
  if ([...params.keys()].some((key) => !fields.includes(key)) ||
    fields.some((key) => params.getAll(key).length > 1)) {
    throw new Error("URL có tham số không hỗ trợ hoặc bị lặp.");
  }

  const values = Object.fromEntries(fields.map((key) =>
    [key, (params.get(key) ?? "").trim()]));
  const fail = (message) => { throw new Error(message); };

  if ([...values.search].length > 100) fail("Tìm kiếm tối đa 100 ký tự.");
  if (values.category && (!/^[1-9]\d*$/.test(values.category) ||
    Number(values.category) > 2147483647)) fail("Danh mục không hợp lệ.");
  for (const key of ["minPrice", "maxPrice"]) {
    if (values[key] && !pricePattern.test(values[key])) {
      fail("Giá tối đa 13 số nguyên và 2 số lẻ, dùng dấu chấm.");
    }
  }
  if (values.minPrice && values.maxPrice &&
    cents(values.minPrice) > cents(values.maxPrice)) {
    fail("Giá từ không được lớn hơn giá đến.");
  }
  if (values.sort && !sorts.includes(values.sort)) fail("Sắp xếp không hợp lệ.");
  if (values.page && (!/^[1-9]\d*$/.test(values.page) ||
    Number(values.page) > 1000000)) fail("Trang không hợp lệ.");

  const query = new URLSearchParams();
  for (const key of fields) {
    if (values[key] !== "") query.set(key, values[key]);
  }
  return query;
};

export { readQuery };
