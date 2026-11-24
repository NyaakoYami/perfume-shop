import api from "./api";

const searchProducts = async (query, _page, signal) => {
  const params = new URLSearchParams(query);
  params.set("limit", "6");
  const response = await api.get("/products", { params, signal });
  return response.data;
};

const getCategories = async (_id, _page, signal) => {
  const response = await api.get("/categories", { signal });
  return response.data.data;
};

export { searchProducts, getCategories };
