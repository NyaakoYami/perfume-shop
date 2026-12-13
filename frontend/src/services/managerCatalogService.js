// Buổi 13: API quản lý danh mục, sản phẩm và tải ảnh (Manager/Admin).
import api from "./api";

const config = (token, signal) => ({
  headers: { Authorization: `Bearer ${token}` }, signal
});

const getManagementProducts = async (token, _page, signal) => {
  const response = await api.get("/management/products", config(token, signal));
  return response.data.data;
};

const getManagementProduct = async (token, id, signal) => {
  const response = await api.get(`/management/products/${id}`, config(token, signal));
  return response.data.data;
};

const getManagementCategories = async (token, _page, signal) => {
  const response = await api.get("/management/categories", config(token, signal));
  return response.data.data;
};

// Dữ liệu cho form sản phẩm: danh mục mọi trạng thái và thương hiệu đang hoạt động.
const getEditorOptions = async (token, _page, signal) => {
  const [categories, brands] = await Promise.all([
    api.get("/management/categories", config(token, signal)),
    api.get("/brands", { signal })
  ]);
  return { categories: categories.data.data, brands: brands.data.data };
};

const createProduct = async (body, token) => {
  const response = await api.post("/products", body, config(token));
  return response.data.data;
};

const updateProduct = async (id, body, token) => {
  const response = await api.put(`/products/${id}`, body, config(token));
  return response.data.data;
};

const changeProductStatus = async (id, status, token) => {
  const response = await api.patch(`/products/${id}/status`, { status }, config(token));
  return response.data.data;
};

const discontinueProduct = async (id, token) => {
  const response = await api.delete(`/products/${id}`, config(token));
  return response.data;
};

const createCategory = async (body, token) => {
  const response = await api.post("/categories", body, config(token));
  return response.data.data;
};

const updateCategory = async (id, body, token) => {
  const response = await api.put(`/categories/${id}`, body, config(token));
  return response.data.data;
};

const deleteCategory = async (id, token) => {
  const response = await api.delete(`/categories/${id}`, config(token));
  return response.data;
};

// Ảnh lớn cần thời gian hơn mức 10 giây mặc định.
const UPLOAD_TIMEOUT_MS = 60000;

const uploadProductImage = async (file, token) => {
  const form = new FormData();
  form.append("image", file);
  const response = await api.post("/management/uploads", form,
    { ...config(token), timeout: UPLOAD_TIMEOUT_MS });
  return response.data.data;
};

export { getManagementProducts, getManagementProduct, getManagementCategories,
  getEditorOptions, createProduct, updateProduct, changeProductStatus,
  discontinueProduct, createCategory, updateCategory, deleteCategory,
  uploadProductImage };
