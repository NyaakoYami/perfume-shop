// Tổng quan quản trị: thống kê bán hàng (doanh thu = đơn đã thanh toán, không hủy) và lối vào các việc của Admin.
import { Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import { RequestError } from "../../components/products/CatalogUI";
import { useAuth } from "../../contexts/AuthContext";
import useAccountRequest from "../../hooks/useAccountRequest";
import { getAdminStats } from "../../services/statsService";
import { priceText } from "../../utils/catalogDisplay";
import { orderLabel } from "../../utils/orderDisplay";

const count = (value) => Number(value).toLocaleString("vi-VN");

const Figure = ({ value, label }) => (
  <li><strong>{value}</strong><span>{label}</span></li>
);

const MonthBars = ({ rows }) => {
  const max = Math.max(...rows.map((row) => Number(row.revenue)), 1);
  return (
    <ul className="stat-bars" aria-label="Doanh thu theo tháng">
      {rows.map((row) => (
        <li key={row.month}>
          <span>{row.month}</span>
          <span className="stat-bar" style={{ width: `${(Number(row.revenue) / max) * 100}%` }} />
          <span>{priceText(row.revenue)} ({count(row.orders)} đơn)</span>
        </li>
      ))}
    </ul>
  );
};

const Statistics = () => {
  const { data, error, loading, retry } = useAccountRequest(getAdminStats);
  if (loading) return <p role="status">Đang tải thống kê…</p>;
  if (error) return <RequestError retry={retry} />;
  const { totals, by_status: byStatus, by_month: byMonth, top_products: top } = data;

  return (
    <>
      <ul className="ledger" aria-label="Số liệu bán hàng">
        <Figure value={priceText(totals.revenue)} label="Doanh thu (đơn đã thanh toán, không hủy)" />
        <Figure value={count(totals.order_count)} label={`Tổng đơn hàng, ${count(totals.today_orders)} đơn hôm nay`} />
        <Figure value={count(totals.pending_confirmation)} label="Đơn chờ xác nhận" />
        <Figure value={count(totals.customer_count)} label="Khách hàng" />
      </ul>
      <section aria-labelledby="stat-month">
        <h2 id="stat-month">Doanh thu 6 tháng gần nhất</h2>
        {byMonth.length === 0 ? <p>Chưa có doanh thu.</p> : <MonthBars rows={byMonth} />}
      </section>
      <section aria-labelledby="stat-status">
        <h2 id="stat-status">Đơn hàng theo trạng thái</h2>
        <ul>{byStatus.map((row) => (
          <li key={row.status}>{orderLabel(row.status)}: {count(row.total)}</li>
        ))}</ul>
      </section>
      <section aria-labelledby="stat-top">
        <h2 id="stat-top">Sản phẩm bán chạy</h2>
        <ol>{top.map((item) => (
          <li key={item.product_id}>{item.name}: {count(item.quantity)} sản phẩm, {priceText(item.revenue)}</li>
        ))}</ol>
      </section>
    </>
  );
};

const AdminDashboard = () => {
  const { user } = useAuth();
  return (
    <>
      <PageHeader title="Tổng quan quản trị" description={`Xin chào ${user.full_name}.`} />
      <Statistics />
      <h2>Việc thường làm</h2>
      <ul className="task-list">
        <li><Link to="/admin/users">Quản lý người dùng <span>Tìm, lọc, khóa, đổi vai trò</span></Link></li>
        <li><Link to="/admin/users?status=LOCKED">Tài khoản đang bị khóa <span>Xem và mở khóa</span></Link></li>
        <li><Link to="/admin/managers/new">Tạo tài khoản Manager <span>Cấp quyền quản lý cửa hàng</span></Link></li>
        <li><Link to="/manager/orders?status=PENDING_CONFIRMATION">Đơn chờ xác nhận <span>Xác nhận đơn mới, kể cả đơn COD</span></Link></li>
        <li><Link to="/manager">Tổng quan bán hàng <span>Việc cần xử lý của cửa hàng</span></Link></li>
        <li><Link to="/manager/products">Sản phẩm và danh mục <span>Thêm, sửa, ẩn, tồn kho</span></Link></li>
        <li><Link to="/manager/orders">Đơn hàng <span>Duyệt đơn, sửa sản phẩm, áp mã giảm giá</span></Link></li>
        <li><Link to="/manager/coupons">Mã giảm giá <span>Tạo và chỉnh sửa mã NOEL</span></Link></li>
        <li><Link to="/manager/reviews">Kiểm duyệt đánh giá <span>Ẩn hiện, xem đơn đã mua</span></Link></li>
      </ul>
    </>
  );
};

export default AdminDashboard;
