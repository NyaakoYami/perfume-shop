import { useParams, Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import { RequestError } from "../../components/products/CatalogUI";
import PaymentHistory from "../../components/payments/PaymentHistory";
import useAccountRequest from "../../hooks/useAccountRequest";
import useAccountAction from "../../hooks/useAccountAction";
import { getManagementPayments, simulatePayment } from "../../services/commerceService";
import { validProductId, priceText } from "../../utils/catalogDisplay";
import { paymentLabel } from "../../utils/orderDisplay";

const Gateway = ({ id }) => {
  const { data, error, loading, retry } = useAccountRequest(getManagementPayments, id);
  const action = useAccountAction();
  const pending = data?.attempts.find((attempt) => attempt.status === "PENDING");

  const send = async (status) => {
    const outcome = await action.run((token) => simulatePayment(id,
      { transaction_code: pending.transaction_code, status }, token));
    if (outcome?.ok) retry();
  };

  if (loading) return <p role="status">Đang tải giao dịch…</p>;
  if (error) return <RequestError retry={retry} />;

  return (
    <>
      <p>Phương thức {data.payment_method}, {paymentLabel(data.payment_status)}, {priceText(data.total_amount)}</p>
      <PaymentHistory attempts={data.attempts} />
      {pending ? (
        <div>
          <p>Giao dịch chờ: {pending.transaction_code}</p>
          <button type="button" disabled={action.busy || action.locked}
            onClick={() => send("SUCCESS")}>Mô phỏng thành công</button>{" "}
          <button type="button" disabled={action.busy || action.locked}
            onClick={() => send("FAILED")}>Mô phỏng thất bại</button>
        </div>
      ) : <p>Không có giao dịch đang chờ.</p>}
      {action.message && <p role="alert">{action.message}</p>}
      {action.locked && <button type="button" onClick={() => { action.unlock(); retry(); }}>Tải lại</button>}
    </>
  );
};

const SimulatedPaymentPage = () => {
  const { id } = useParams();
  return (
    <>
      <PageHeader title="Cổng thanh toán mô phỏng" />
      {validProductId(id) ? <Link to={`/manager/orders/${id}`}>Về chi tiết đơn</Link>
        : <Link to="/manager/orders">Về danh sách đơn</Link>}
      {validProductId(id) ? <Gateway key={id} id={id} />
        : <p role="alert">Mã đơn không hợp lệ.</p>}
    </>
  );
};

export default SimulatedPaymentPage;
