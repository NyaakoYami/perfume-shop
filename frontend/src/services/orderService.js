import api from "./api";

const config = (token, signal) => ({
  headers: { Authorization: `Bearer ${token}` }, signal
});

const getCheckoutOptions = async (token, _page, signal) => {
  const response = await api.get("/checkout/options", config(token, signal));
  return response.data.data;
};

const createOrder = async (body, token) => {
  const response = await api.post("/orders", body, config(token));
  return response.data.data;
};

const getOrders = async (token, page, signal) => {
  const response = await api.get("/orders/my-orders",
    { ...config(token, signal), params: { page, limit: 10 } });
  return response.data.data;
};

const getOrder = async (token, id, signal) => {
  const response = await api.get(`/orders/${id}`, config(token, signal));
  return response.data.data;
};

const cancelOrder = async (id, reason, token) => {
  const response = await api.patch(`/orders/${id}/cancel`, { reason },
    config(token));
  return response.data.data;
};

const createReview = async (productId, body, token) => {
  const response = await api.post(`/products/${productId}/reviews`, body,
    config(token));
  return response.data.data;
};

export { getCheckoutOptions, createOrder, getOrders, getOrder, cancelOrder,
  createReview };
