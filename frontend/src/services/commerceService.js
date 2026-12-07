import api from "./api";

const config = (token, signal) => ({
  headers: { Authorization: `Bearer ${token}` }, signal
});

const getOrderPayments = async (token, id, signal) => {
  const response = await api.get(`/orders/${id}/payments`, config(token, signal));
  return response.data.data;
};

const createPaymentSession = async (id, token) => {
  const response = await api.post(`/orders/${id}/payments`, {}, config(token));
  return response.data.data;
};

const getManagementPayments = async (token, id, signal) => {
  const response = await api.get(`/management/orders/${id}/payments`,
    config(token, signal));
  return response.data.data;
};

const simulatePayment = async (id, body, token) => {
  const response = await api.post(`/management/orders/${id}/simulate-payment`,
    body, config(token));
  return response.data.data;
};

const getMyReviews = async (token, page, signal) => {
  const response = await api.get("/reviews/my-reviews",
    { ...config(token, signal), params: { page, limit: 10 } });
  return response.data.data;
};

const updateReview = async (id, body, token) => {
  const response = await api.put(`/reviews/${id}`, body, config(token));
  return response.data.data;
};

const deleteReview = async (id, token) => {
  const response = await api.delete(`/reviews/${id}`, config(token));
  return response.data.data;
};

const getManagementReviews = async (token, page, signal) => {
  const response = await api.get("/management/reviews",
    { ...config(token, signal), params: { page, limit: 10 } });
  return response.data.data;
};

const moderateReview = async (id, body, token) => {
  const response = await api.patch(`/management/reviews/${id}/status`, body,
    config(token));
  return response.data.data;
};

export { getOrderPayments, createPaymentSession, getManagementPayments,
  simulatePayment, getMyReviews, updateReview, deleteReview,
  getManagementReviews, moderateReview };
