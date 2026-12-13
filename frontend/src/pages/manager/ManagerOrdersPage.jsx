// Buổi 14: danh sách đơn của mọi khách, lọc ở máy chủ, phân trang theo has_next.
import { Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import Pager from "../../components/common/Pager";
import { RequestError } from "../../components/products/CatalogUI";
import ManagerOrderFilters from "../../components/manager/ManagerOrderFilters";
import useAccountRequest from "../../hooks/useAccountRequest";
import useUrlFilters from "../../hooks/useUrlFilters";
import { getManagementOrders } from "../../services/managerOrderService";
import { priceText } from "../../utils/catalogDisplay";
import { dateText, orderLabel, paymentLabel } from "../../utils/orderDisplay";
import { readOrderFilters } from "../../utils/managementQuery";

const orderTone = (status) => (status === "CANCELLED" ? "is-bad"
  : status === "COMPLETED" ? "is-good" : "is-warn");
const paymentTone = (status) => (status === "PAID" ? "is-good"
  : status === "FAILED" ? "is-bad" : "");

const OrderTable = ({ queryKey, page, goTo }) => {
  const { data, error, loading, retry } = useAccountRequest(getManagementOrders, queryKey);
  if (loading) return <p role="status">Đang tải đơn hàng…</p>;
  if (error) return <RequestError retry={retry} />;
  if (data.items.length === 0) {
    return <p>{page === 1 ? "Không có đơn nào khớp bộ lọc." : "Không còn đơn ở trang này."}</p>;
  }
  return (
    <>
      <div className="table-scroll">
        <table className="data-table">
          <thead><tr>
            <th scope="col">Mã đơn</th><th scope="col">Ngày đặt</th><th scope="col">Khách hàng</th>
            <th scope="col" className="num">Tổng tiền</th><th scope="col">Đơn hàng</th><th scope="col">Thanh toán</th>
          </tr></thead>
          <tbody>
            {data.items.map((order) => (
              <tr key={order.id}>
                <td><Link to={`/manager/orders/${order.id}`}>{order.order_code}</Link></td>
                <td>{dateText(order.created_at)}</td>
                <td><span className="cell-title">{order.recipient_name}<small>{order.customer_email}</small></span></td>
                <td className="num">{priceText(order.total_amount)}</td>
                <td><span className={`status-tag ${orderTone(order.order_status)}`}>{orderLabel(order.order_status)}</span></td>
                <td><span className={`status-tag ${paymentTone(order.payment_status)}`}>
                  {paymentLabel(order.payment_status)}, {order.payment_method}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} hasNext={data.pagination.has_next} onPage={goTo} label="Phân trang đơn hàng" />
    </>
  );
};

const ManagerOrdersPage = () => {
  const filters = useUrlFilters(readOrderFilters);
  return (
    <>
      <PageHeader title="Đơn hàng" description="Lọc theo mã đơn, trạng thái, thanh toán và khoảng ngày đặt." />
      <ManagerOrderFilters key={filters.key ?? "invalid"} query={filters.query}
        apply={filters.apply} clear={filters.clear} />
      {filters.error
        ? <p role="alert">{filters.error} <button type="button" onClick={filters.clear}>Xóa bộ lọc</button></p>
        : <OrderTable queryKey={filters.key} page={filters.page} goTo={filters.goTo} />}
    </>
  );
};

export default ManagerOrdersPage;
