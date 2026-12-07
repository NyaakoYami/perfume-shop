import api from "./api";

const searchProducts = async (query, _page, signal) => {
  const params = new URLSearchParams(query);
  params.set("limit", "12");
  const response = await api.get("/products", { params, signal });
  return response.data;
};

const getCategories = async (_id, _page, signal) => {
  const response = await api.get("/categories", { signal });
  return response.data.data;
};

// Trang chủ: sản phẩm đang giảm giá và danh sách thương hiệu.
const getSaleProducts = async (_id, _page, signal) => {
  const response = await api.get("/products", {
    params: { onSale: "1", inStock: "1", sort: "price_desc", limit: 9 }, signal
  });
  return response.data.data;
};

const getBrands = async (_id, _page, signal) => {
  const response = await api.get("/brands", { signal });
  return response.data.data;
};

export { searchProducts, getCategories, getSaleProducts, getBrands };
