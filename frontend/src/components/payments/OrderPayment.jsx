import { Link } from "react-router-dom";
import useAccountRequest from "../../hooks/useAccountRequest";
import useAccountAction from "../../hooks/useAccountAction";
import { getOrderPayments, createPaymentSession } from "../../services/commerceService";
import { RequestError } from "../products/CatalogUI";
import PaymentHistory from "./PaymentHistory";

// Khu thanh toán của khách: xem giao dịch, tạo phiên SIMULATED khi đơn còn chờ.
const OrderPayment = ({ order, onChanged }) => {
  const { data, error, loading, retry } =
    useAccountRequest(getOrderPayments, order.id);
  const action = useAccountAction();
  const waiting = order.payment_method === "SIMULATED" &&
    order.order_status === "PENDING_PAYMENT" &&
    ["UNPAID", "FAILED"].includes(order.payment_status);

  const create = async () => {
    const outcome = await action.run((token) =>
      createPaymentSession(order.id, token));
    if (outcome?.ok) {
      retry();
      onChanged?.();
    }
  };

  const pending = data?.attempts.find((attempt) => attempt.status === "PENDING");

  return (
    <>
      {loading && <p role="status">Đang tải thanh toán…</p>}
      {error && <RequestError retry={retry} />}
      {data && <PaymentHistory attempts={data.attempts} />}
      {waiting && (
        <div>
          <button type="button" disabled={action.busy || action.locked}
            onClick={create}>
            {pending ? "Dùng lại phiên thanh toán" : "Tạo phiên thanh toán mô phỏng"}
          </button>
          {action.message && <p role="alert">{action.message}</p>}
          {action.locked && <button type="button" onClick={() => { action.unlock(); retry(); }}>Tải lại</button>}
          {pending && <p>Mã giao dịch {pending.transaction_code}. Quản lý sẽ
            xác nhận kết quả tại cổng mô phỏng. Bạn cũng có thể{" "}
            <Link to="/orders">quay lại danh sách đơn</Link>.</p>}
        </div>
      )}
    </>
  );
};

export default OrderPayment;
