import { useEffect, useRef, useState } from "react";
import { useAuth, TOKEN_KEY } from "../contexts/AuthContext";
import { getCart } from "../services/cartService";
import { authError } from "../services/authService";
import useRequest from "./useRequest";

const useCart = () => {
  const { signOut } = useAuth();
  const token = sessionStorage.getItem(TOKEN_KEY);
  const request = useRequest(getCart, token);
  const sending = useRef(false);
  const active = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  useEffect(() => {
    if (!token || request.error?.response?.status === 401) signOut();
  }, [token, request.error, signOut]);

  const mutate = async (operation) => {
    if (sending.current || request.loading || request.error) return;
    sending.current = true;
    setBusy(true);
    setMessage("");
    const current = () => active.current &&
      sessionStorage.getItem(TOKEN_KEY) === token;

    try {
      await operation(token);
      if (current()) setMessage("Đã lưu thay đổi. Đang đọc lại giỏ.");
    } catch (error) {
      if (!current()) return;
      if (error.response?.status === 401) {
        signOut();
        return;
      }
      setMessage(!error.response || error.response.status >= 500
        ? "Chưa xác nhận kết quả. Hãy đối chiếu giỏ vừa tải trước khi thử lại."
        : authError(error));
    } finally {
      sending.current = false;
      if (current()) {
        request.retry();
        setBusy(false);
      }
    }
  };

  return { ...request, busy, message, mutate };
};

export default useCart;
