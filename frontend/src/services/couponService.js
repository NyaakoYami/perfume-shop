// Mã giảm giá: khách xem/áp thử ở trang đặt hàng; Manager quản lý danh sách mã.
import api from "./api";

const config = (token, signal) => ({
  headers: { Authorization: `Bearer ${token}` }, signal
});

const getAvailableCoupons = async (token, _page, signal) => {
  const response = await api.get("/checkout/coupons", config(token, signal));
  return response.data.data;
};

const previewCoupon = async (body, token) => {
  const response = await api.post("/checkout/coupon-preview", body, config(token));
  return response.data.data;
};

const getManagementCoupons = async (token, page, signal) => {
  const response = await api.get("/management/coupons",
    { ...config(token, signal), params: { page, limit: 20 } });
  return response.data.data;
};

const createCoupon = async (body, token) => {
  const response = await api.post("/management/coupons", body, config(token));
  return response.data.data;
};

const updateCoupon = async (id, body, token) => {
  const response = await api.put(`/management/coupons/${id}`, body, config(token));
  return response.data.data;
};

const adjustCoupon = async (id, body, token) => {
  const response = await api.patch(`/management/coupons/${id}`, body, config(token));
  return response.data.data;
};

export { adjustCoupon, getAvailableCoupons, previewCoupon, getManagementCoupons, createCoupon,
  updateCoupon };
