// Buổi 14: chi tiết đơn cho Manager: người nhận, snapshot sản phẩm, lịch sử, thao tác.
import { Link, useParams } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { RequestError } from "../../components/products/CatalogUI";
import ManagerOrderActions from "../../components/manager/ManagerOrderActions";
import ManagerOrderEditor from "../../components/manager/ManagerOrderEditor";
import useAccountRequest from "../../hooks/useAccountRequest";
import { getManagementOrder } from "../../services/managerOrderService";
import { priceText, validProductId } from "../../utils/catalogDisplay";
import { dateText, orderLabel, paymentLabel } from "../../utils/orderDisplay";
import { paymentMethodLabel } from "../../utils/managementDisplay";

const OrderDetails = ({ id }) => {
  const { data: order, error, loading, retry } = useAccountRequest(getManagementOrder, id);
  if (loading) return <p role="status">Đang tải đơn hàng…</p>;
  if (error?.response?.status === 404) {
    return <EmptyState title="Không tìm thấy đơn hàng" description="Đơn không tồn tại."
      to="/manager/orders" linkLabel="Về danh sách đơn" />;
  }
  if (error) return <RequestError retry={retry} />;

  return (
    <>
      <PageHeader title={`Đơn ${order.order_code}`} />
      <dl className="detail-list">
        <dt>Ngày đặt</dt><dd>{dateText(order.created_at)}</dd>
        <dt>Trạng thái</dt><dd>{orderLabel(order.order_status)}</dd>
        <dt>Thanh toán</dt><dd>{paymentLabel(order.payment_status)}, {paymentMethodLabel(order.payment_method)}</dd>
        <dt>Người nhận</dt><dd>{order.recipient_name}, {order.recipient_phone}</dd>
        <dt>Địa chỉ</dt><dd>{order.shipping_address}</dd>
        {order.coupon_code && <><dt>Mã giảm giá</dt><dd>{order.coupon_code}</dd></>}
        {order.note && <><dt>Ghi chú của khách</dt><dd>{order.note}</dd></>}
        {order.cancel_reason && <><dt>Lý do hủy</dt><dd>{order.cancel_reason}</dd></>}
      </dl>
      <ManagerOrderActions key={`${order.order_status}:${order.payment_status}`} order={order} onDone={retry} />
      <ManagerOrderEditor key={`${order.total_amount}:${order.coupon_code}:${order.items.map((i) => `${i.product_id}x${i.quantity}`).join(",")}`}
        order={order} onDone={retry} />
      <section aria-labelledby="lines">
        <h2 id="lines">Sản phẩm (giá lúc đặt)</h2>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr>
              <th scope="col">Sản phẩm</th><th scope="col" className="num">Đơn giá</th>
              <th scope="col" className="num">SL</th><th scope="col" className="num">Thành tiền</th>
            </tr></thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td><Link to={`/manager/products/${item.product_id}/edit`}>{item.product_name}</Link></td>
                  <td className="num">{priceText(item.unit_price)}</td>
                  <td className="num">{item.quantity}</td>
                  <td className="num">{priceText(item.total_price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <dl className="detail-list">
          <dt>Tạm tính</dt><dd>{priceText(order.subtotal)}</dd>
          {Number(order.discount_amount) > 0 && (
            <><dt>Giảm giá{order.coupon_code ? ` (${order.coupon_code})` : ""}</dt>
              <dd>-{priceText(order.discount_amount)}</dd></>
          )}
          {Number(order.vat_amount) > 0 && <><dt>VAT 8%</dt><dd>{priceText(order.vat_amount)}</dd></>}
          <dt>Phí vận chuyển</dt><dd>{priceText(order.shipping_fee)}</dd>
          <dt>Tổng cộng</dt><dd><strong>{priceText(order.total_amount)}</strong></dd>
        </dl>
      </section>
      <section aria-labelledby="history">
        <h2 id="history">Lịch sử trạng thái</h2>
        <ol>
          {order.history.map((row) => (
            <li key={row.id}>{dateText(row.created_at)}: {row.old_status ? `${orderLabel(row.old_status)} → ` : ""}
              {orderLabel(row.new_status)}{row.note ? ` (${row.note})` : ""}</li>
          ))}
        </ol>
      </section>
    </>
  );
};

const ManagerOrderDetailsPage = () => {
  const { id } = useParams();
  return (
    <>
      <Link to="/manager/orders">Danh sách đơn hàng</Link>
      {validProductId(id) ? <OrderDetails key={id} id={id} />
        : <p role="alert">Mã đơn không hợp lệ.</p>}
    </>
  );
};

export default ManagerOrderDetailsPage;
