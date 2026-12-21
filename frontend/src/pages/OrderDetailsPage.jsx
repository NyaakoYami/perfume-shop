import { Link, useLocation, useParams } from "react-router-dom";
import PageHeader from "../components/common/PageHeader";
import EmptyState from "../components/common/EmptyState";
import { RequestError } from "../components/products/CatalogUI";
import CancelOrder from "../components/orders/CancelOrder";
import PurchaseReview from "../components/orders/PurchaseReview";
import OrderPayment from "../components/payments/OrderPayment";
import useAccountRequest from "../hooks/useAccountRequest";
import { getOrder } from "../services/orderService";
import { validProductId, priceText } from "../utils/catalogDisplay";
import { orderLabel, paymentLabel, dateText, canCancel } from "../utils/orderDisplay";

const OrderDetails = ({ id }) => {
  const { data: order, error, loading, retry } = useAccountRequest(getOrder, id);
  const { state } = useLocation();
  const status = error?.response?.status;

  if (loading) return <p role="status">Đang tải đơn hàng…</p>;
  if (status === 404 || status === 403) {
    return <EmptyState title="Không tìm thấy đơn hàng"
      description="Đơn không tồn tại hoặc không thuộc tài khoản của bạn."
      to="/orders" linkLabel="Về danh sách đơn" />;
  }
  if (error) return <RequestError retry={retry} />;

  return (
    <>
      {state?.placed && (
        <section className="order-success" role="status">
          <h2>Đặt hàng thành công</h2>
          <p>{order.payment_method === "COD"
            ? "Đơn thanh toán khi nhận hàng đang chờ cửa hàng xác nhận. Bạn sẽ thấy trạng thái cập nhật tại trang này."
            : "Thanh toán online đã thành công, đơn đã được xác nhận và đang được chuẩn bị."}</p>
        </section>
      )}
      <PageHeader title={`Đơn ${order.order_code}`} />
      <Link to="/orders">Danh sách đơn hàng</Link>
      <p>{dateText(order.created_at)}</p>
      <p>Trạng thái: {orderLabel(order.order_status)}, {paymentLabel(order.payment_status)}</p>
      <section aria-labelledby="receiver">
        <h2 id="receiver">Người nhận</h2>
        <p>{order.recipient_name}, {order.recipient_phone}</p>
        <p>{order.shipping_address}</p>
        {order.note && <p>Ghi chú: {order.note}</p>}
      </section>
      <section aria-labelledby="lines">
        <h2 id="lines">Sản phẩm</h2>
        {order.items.map((item) => (
          <article key={item.id} className="order-card">
            <h3>{validProductId(String(item.product_id))
              ? <Link to={`/products/${item.product_id}`}>{item.product_name}</Link>
              : item.product_name}</h3>
            <p>{priceText(item.unit_price)} × {item.quantity} = {priceText(item.total_price)}</p>
            {order.order_status === "COMPLETED" && (
              <PurchaseReview item={item} onDone={retry} />
            )}
          </article>
        ))}
        <p>Tạm tính {priceText(order.subtotal)}</p>
        {Number(order.discount_amount) > 0 && (
          <p>Giảm giá{order.coupon_code ? ` (${order.coupon_code})` : ""} -{priceText(order.discount_amount)}</p>
        )}
        {Number(order.vat_amount) > 0 && <p>VAT 8% {priceText(order.vat_amount)}</p>}
        <p>Phí vận chuyển {priceText(order.shipping_fee)}</p>
        <p><strong>Tổng cộng {priceText(order.total_amount)}</strong></p>
      </section>
      <OrderPayment order={order} onChanged={retry} />
      <section aria-labelledby="history">
        <h2 id="history">Lịch sử trạng thái</h2>
        <ol>
          {order.history.map((row, index) => (
            <li key={index}>
              {dateText(row.created_at)}: {orderLabel(row.new_status)}
              {row.note ? ` (${row.note})` : ""}
            </li>
          ))}
        </ol>
      </section>
      {canCancel(order) && <CancelOrder orderId={order.id} onDone={retry} />}
    </>
  );
};

const OrderDetailsPage = () => {
  const { id } = useParams();
  if (!validProductId(id)) {
    return <EmptyState title="Đơn hàng không hợp lệ"
      description="Mã đơn không đúng định dạng." to="/orders"
      linkLabel="Về danh sách đơn" />;
  }
  return <OrderDetails key={id} id={id} />;
};

export default OrderDetailsPage;
