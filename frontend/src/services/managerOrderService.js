// Buổi 14: API quản lý đơn hàng (Manager/Admin).
import api from "./api";

const config = (token, signal) => ({
  headers: { Authorization: `Bearer ${token}` }, signal
});

// query: chuỗi URLSearchParams đã kiểm tra (q, status, payment, from, to, page).
const getManagementOrders = async (token, query, signal) => {
  const params = new URLSearchParams(query);
  params.set("limit", "20");
  const response = await api.get("/management/orders", { ...config(token, signal), params });
  return response.data.data;
};

const getManagementOrder = async (token, id, signal) => {
  const response = await api.get(`/management/orders/${id}`, config(token, signal));
  return response.data.data;
};

const changeOrderStatus = async (id, orderStatus, token) => {
  const response = await api.patch(`/management/orders/${id}/status`,
    { order_status: orderStatus }, config(token));
  return response.data.data;
};

const cancelManagementOrder = async (id, reason, token) => {
  const response = await api.patch(`/management/orders/${id}/cancel`, { reason },
    config(token));
  return response.data.data;
};

const collectCod = async (id, token) => {
  const response = await api.post(`/management/orders/${id}/collect-cod`, {},
    config(token));
  return response.data.data;
};

// Sửa đơn: items là danh sách đầy đủ sau khi sửa; coupon_code bỏ trống = giữ mã,
// null = gỡ mã, chuỗi = áp mã khác.
const editOrderItems = async (id, body, token) => {
  const response = await api.put(`/management/orders/${id}/items`, body, config(token));
  return response.data.data;
};

// Tìm sản phẩm đang bán để thêm vào đơn (API công khai).
const searchProductsForOrder = async (text, signal) => {
  const response = await api.get("/products", { params: { search: text, limit: 8 }, signal });
  return response.data.data;
};

const getManagerOverview = async (token, _page, signal) => {
  const response = await api.get("/management/overview", config(token, signal));
  return response.data.data;
};

export { getManagementOrders, getManagementOrder, changeOrderStatus,
  cancelManagementOrder, collectCod, editOrderItems, getManagerOverview, searchProductsForOrder };
