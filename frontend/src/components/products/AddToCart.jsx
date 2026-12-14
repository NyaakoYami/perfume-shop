import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth, TOKEN_KEY } from "../../contexts/AuthContext";
import { addOneToCart } from "../../services/catalogService";
import { authError } from "../../services/authService";
import Toast from "../common/Toast";

const AddToCart = ({ id, stock }) => {
  const { user, signOut } = useAuth();
  const sending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const closeToast = useCallback(() => setMessage(null), []);

  const add = async () => {
    if (sending.current) return;
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token) {
      signOut();
      return;
    }

    sending.current = true;
    setBusy(true);
    setMessage(null);
    try {
      await addOneToCart(id, token);
      if (sessionStorage.getItem(TOKEN_KEY) === token) {
        setMessage({ text: "Đã thêm một sản phẩm vào giỏ." });
      }
    } catch (error) {
      if (sessionStorage.getItem(TOKEN_KEY) !== token) return;
      if (error.response?.status === 401) {
        signOut();
        return;
      }
      const text = !error.response
        ? "Chưa xác nhận được kết quả. Hãy kiểm tra giỏ trước khi thêm lại."
        : authError(error);
      setMessage({ text, error: true });
    } finally {
      sending.current = false;
      setBusy(false);
    }
  };

  if (Number(stock) <= 0) return null;

  if (!user) {
    return <Link className="button" to="/login"
      state={{ returnTo: `/products/${id}` }}>Đăng nhập để thêm vào giỏ</Link>;
  }

  if (user.role !== "CUSTOMER") return null;

  return (
    <>
      <button className="button catalog-button" type="button"
        disabled={busy} onClick={add}>
        {busy ? "Đang thêm…" : "Thêm vào giỏ"}
      </button>
      <Toast message={message} onClose={closeToast} />
    </>
  );
};

export default AddToCart;
