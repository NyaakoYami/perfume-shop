import { useEffect } from "react";

// Thông báo nhỏ ở góc trên bên phải, tự tắt sau vài giây.
const Toast = ({ message, onClose, duration = 3500 }) => {
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [message, onClose, duration]);

  if (!message) return null;
  return (
    <div className={`toast${message.error ? " is-error" : ""}`}
      role={message.error ? "alert" : "status"}>
      <span>{message.text}</span>
      <button type="button" className="toast-close" aria-label="Đóng thông báo"
        onClick={onClose}>×</button>
    </div>
  );
};

export default Toast;
