import { useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../components/common/PageHeader";
import { RequestError } from "../components/products/CatalogUI";
import useAccountRequest from "../hooks/useAccountRequest";
import { getOrders } from "../services/orderService";
import { priceText } from "../utils/catalogDisplay";
import { orderLabel, paymentLabel, dateText } from "../utils/orderDisplay";

const OrdersPage = () => {
  const [page, setPage] = useState(1);
  const { data, error, loading, retry } = useAccountRequest(getOrders, undefined, page);

  return (
    <>
      <PageHeader title="Đơn hàng của tôi" />
      {loading && <p role="status">Đang tải đơn hàng…</p>}
      {error && <RequestError retry={retry} />}
      {data && data.items.length === 0 && (
        <p>{page === 1 ? "Bạn chưa có đơn hàng." : "Không còn đơn hàng ở trang này."}{" "}
          <Link to="/products">Xem sản phẩm</Link></p>
      )}
      {data && data.items.map((order) => (
        <article key={order.id} className="order-card">
          <h2><Link to={`/orders/${order.id}`}>{order.order_code}</Link></h2>
          <p>{dateText(order.created_at)}</p>
          <p>{orderLabel(order.order_status)} · {paymentLabel(order.payment_status)}</p>
          <p>Tổng cộng {priceText(order.total_amount)}</p>
        </article>
      ))}
      {data && (page > 1 || data.pagination.has_next) && (
        <nav className="catalog-actions" aria-label="Phân trang đơn hàng">
          <button type="button" disabled={page === 1}
            onClick={() => setPage(page - 1)}>Trang trước</button>
          <span>Trang {page}</span>
          <button type="button" disabled={!data.pagination.has_next}
            onClick={() => setPage(page + 1)}>Trang sau</button>
        </nav>
      )}
    </>
  );
};

export default OrdersPage;
