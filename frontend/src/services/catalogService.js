import api from "./api";

const listProducts = async (page, signal) => {
  const response = await api.get("/products", {
    params: { page, limit: 6 }, signal
  });
  return response.data;
};

const getProduct = async (id, signal) => {
  const response = await api.get(`/products/${id}`, { signal });
  return response.data.data;
};

const getReviews = async (id, page, signal) => {
  const response = await api.get(`/products/${id}/reviews`, {
    params: { page, limit: 5 }, signal
  });
  return response.data.data;
};

const addOneToCart = async (id, token) => {
  await api.post("/cart", { product_id: Number(id), quantity: 1 }, {
    headers: { Authorization: `Bearer ${token}` }
  });
};

export { listProducts, getProduct, getReviews, addOneToCart };
