// Buổi 15: API quản trị người dùng (chỉ Admin).
import api from "./api";

const config = (token, signal) => ({
  headers: { Authorization: `Bearer ${token}` }, signal
});

// query: chuỗi URLSearchParams đã kiểm tra (q, role, status, page).
const getUsers = async (token, query, signal) => {
  const params = new URLSearchParams(query);
  params.set("limit", "20");
  const response = await api.get("/admin/users", { ...config(token, signal), params });
  return response.data.data;
};

const getUser = async (token, id, signal) => {
  const response = await api.get(`/admin/users/${id}`, config(token, signal));
  return response.data.data;
};

const createManager = async (body, token) => {
  const response = await api.post("/admin/managers", body, config(token));
  return response.data.data;
};

const changeUserRole = async (id, role, token) => {
  const response = await api.patch(`/admin/users/${id}/role`, { role }, config(token));
  return response.data.data;
};

const changeUserStatus = async (id, status, token) => {
  const response = await api.patch(`/admin/users/${id}/status`, { status }, config(token));
  return response.data.data;
};

export { getUsers, getUser, createManager, changeUserRole, changeUserStatus };
