import { useEffect, useRef, useState } from "react";
import { useAuth, TOKEN_KEY } from "../contexts/AuthContext";
import { authError } from "../services/authService";

// Gửi một thao tác ghi: không tự thử lại, chặn gửi đôi, 401 đăng xuất,
// 403/404/409/lỗi mạng/5xx khóa form đến khi người dùng tải lại dữ liệu.
const useAccountAction = () => {
  const { signOut } = useAuth();
  const sending = useRef(false);
  const active = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  const run = async (operation) => {
    if (sending.current || locked) return null;
    const token = sessionStorage.getItem(TOKEN_KEY);
    sending.current = true;
    setBusy(true);
    setMessage("");
    const current = () => active.current &&
      sessionStorage.getItem(TOKEN_KEY) === token;
    try {
      const result = await operation(token);
      return current() ? { ok: true, result } : null;
    } catch (error) {
      if (!current()) return null;
      const status = error.response?.status;
      if (status === 401) {
        signOut();
        return null;
      }
      if (!error.response || status >= 500) {
        setMessage("Chưa xác nhận kết quả. Hãy tải lại dữ liệu để đối chiếu trước khi thử lại.");
        setLocked(true);
      } else {
        setMessage(authError(error));
        if ([403, 404, 409].includes(status)) setLocked(true);
      }
      return { ok: false, error };
    } finally {
      sending.current = false;
      if (current()) setBusy(false);
    }
  };

  const unlock = () => { setLocked(false); setMessage(""); };

  return { run, busy, message, locked, unlock };
};

export default useAccountAction;
