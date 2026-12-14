import api from "./api";

const getAdminStats = async (token, _page, signal) => {
  const response = await api.get("/admin/stats", {
    headers: { Authorization: `Bearer ${token}` }, signal
  });
  return response.data.data;
};

export { getAdminStats };
