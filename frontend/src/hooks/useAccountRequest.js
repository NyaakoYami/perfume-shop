import { useCallback, useEffect } from "react";
import { useAuth, TOKEN_KEY } from "../contexts/AuthContext";
import useRequest from "./useRequest";

// Đọc dữ liệu cần đăng nhập. `load(token, idHoặcTrang, signal)`:
// có `id` thì truyền id, không có thì truyền số trang. Gặp 401 thì đăng xuất.
const useAccountRequest = (load, id, page = 1) => {
  const { signOut } = useAuth();
  const token = sessionStorage.getItem(TOKEN_KEY);
  const run = useCallback(
    (_key, currentPage, signal) => load(token, id ?? currentPage, signal),
    [load, token, id]);
  const request = useRequest(run, id ?? "list", page);

  useEffect(() => {
    if (!token || request.error?.response?.status === 401) signOut();
  }, [token, request.error, signOut]);

  return request;
};

export default useAccountRequest;
