import { useState } from "react";
import useAccountAction from "../../hooks/useAccountAction";
import { cancelOrder } from "../../services/orderService";

const CancelOrder = ({ orderId, onDone }) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const action = useAccountAction();

  const submit = async (event) => {
    event.preventDefault();
    const text = reason.trim();
    if (!text || [...text].length > 1000) {
      setError("Nhập lý do hủy (tối đa 1000 ký tự).");
      return;
    }
    setError("");
    const outcome = await action.run((token) => cancelOrder(orderId, text, token));
    if (outcome?.ok) onDone();
  };

  return (
    <form onSubmit={submit} className="order-cancel">
      <h2>Hủy đơn hàng</h2>
      <fieldset disabled={action.busy || action.locked}>
        <label>Lý do hủy
          <textarea value={reason} rows={3} maxLength={1000}
            onChange={(event) => setReason(event.target.value)} />
        </label>
        <button type="submit">{action.busy ? "Đang hủy…" : "Hủy đơn"}</button>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      {action.message && <p role="alert">{action.message}</p>}
      {action.locked && <button type="button" onClick={onDone}>Tải lại đơn hàng</button>}
    </form>
  );
};

export default CancelOrder;
