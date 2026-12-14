// Buổi 14: thao tác của Manager trên một đơn: chuyển bước tiếp theo, ghi nhận COD,
// hủy đơn đủ điều kiện (máy chủ hoàn kho đúng một lần). Buổi 16: mở cổng mô phỏng.
import { useState } from "react";
import { Link } from "react-router-dom";
import useAccountAction from "../../hooks/useAccountAction";
import { useAuth } from "../../contexts/AuthContext";
import { cancelManagementOrder, changeOrderStatus, collectCod } from "../../services/managerOrderService";
import { canCancel, orderLabel } from "../../utils/orderDisplay";
import { canCollectCod, canRefundDelivered, nextOrderStatus, nextStepBlocker } from "../../utils/managementDisplay";

const ManagerOrderActions = ({ order, onDone }) => {
  const action = useAccountAction();
  const { user } = useAuth();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const next = nextOrderStatus[order.order_status];
  const blocker = nextStepBlocker(order, user?.role);
  const disabled = action.busy || action.locked;

  const run = async (operation) => {
    const outcome = await action.run(operation);
    if (outcome?.ok) onDone();
  };

  const cancel = (event) => {
    event.preventDefault();
    const text = reason.trim();
    if (!text || [...text].length > 1000) return setError("Nhập lý do hủy (tối đa 1000 ký tự).");
    setError("");
    return run((token) => cancelManagementOrder(order.id, text, token));
  };

  const refund = (event) => {
    event.preventDefault();
    const text = reason.trim();
    if (!text || [...text].length > 1000) return setError("Nhập lý do hoàn đơn (tối đa 1000 ký tự).");
    const paid = order.payment_status === "PAID";
    const ok = window.confirm(paid
      ? "Hoàn đơn đã giao: hoàn tiền cho khách và cộng lại tồn kho. Không thể hoàn tác. Tiếp tục?"
      : "Hủy đơn đã giao (chưa thu tiền) và cộng lại tồn kho. Không thể hoàn tác. Tiếp tục?");
    if (!ok) return undefined;
    setError("");
    return run((token) => cancelManagementOrder(order.id, text, token));
  };

  return (
    <section className="action-panel" aria-labelledby="order-actions">
      <h2 id="order-actions">Xử lý đơn</h2>
      {next && (
        <div className="row-actions">
          <button type="button" disabled={disabled || Boolean(blocker)}
            onClick={() => run((token) => changeOrderStatus(order.id, next, token))}>
            Chuyển sang: {orderLabel(next)}</button>
          {blocker && <p>{blocker}</p>}
        </div>
      )}
      {canCollectCod(order) && (
        <div className="row-actions">
          <button type="button" disabled={disabled}
            onClick={() => run((token) => collectCod(order.id, token))}>Ghi nhận đã thu tiền COD</button>
        </div>
      )}
      {order.payment_method === "SIMULATED" && (
        <p><Link to={`/manager/orders/${order.id}/payment`}>Mở cổng thanh toán mô phỏng</Link></p>
      )}
      {canCancel(order) && (
        <form className="order-cancel" onSubmit={cancel}>
          <fieldset disabled={disabled}>
            <label>Lý do hủy (khách sẽ thấy)
              <textarea value={reason} rows={2} maxLength={1000}
                onChange={(event) => setReason(event.target.value)} />
            </label>
            <button type="submit">{action.busy ? "Đang xử lý…" : "Hủy đơn và hoàn kho"}</button>
          </fieldset>
        </form>
      )}
      {canRefundDelivered(order) && (
        <form className="order-cancel" onSubmit={refund}>
          <fieldset disabled={disabled}>
            <label>Lý do hoàn đơn đã giao (khách sẽ thấy)
              <textarea value={reason} rows={2} maxLength={1000}
                onChange={(event) => setReason(event.target.value)} />
            </label>
            <button type="submit">{action.busy ? "Đang xử lý…"
              : order.payment_status === "PAID" ? "Hoàn đơn, hoàn tiền và hoàn kho" : "Hủy đơn đã giao và hoàn kho"}</button>
          </fieldset>
        </form>
      )}
      {!next && !canCancel(order) && !canCollectCod(order) && !canRefundDelivered(order) && <p>Đơn đã kết thúc, không còn thao tác.</p>}
      {error && <p role="alert">{error}</p>}
      {action.message && <p role="alert">{action.message}</p>}
      {action.locked && <button type="button" onClick={() => { action.unlock(); onDone(); }}>Tải lại đơn hàng</button>}
    </section>
  );
};

export default ManagerOrderActions;
