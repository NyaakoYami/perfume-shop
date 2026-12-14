// Tổng quan Manager: việc cần xử lý (đơn hàng, COD, kho, đánh giá, mã giảm giá) và số liệu catalog.
import { Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import { RequestError } from "../../components/products/CatalogUI";
import useAccountRequest from "../../hooks/useAccountRequest";
import { getManagementCategories, getManagementProducts } from "../../services/managerCatalogService";
import { getManagerOverview } from "../../services/managerOrderService";

const countCatalog = (products, categories) => ({
  total: products.length,
  active: products.filter((item) => item.status === "ACTIVE").length,
  out: products.filter((item) => item.status === "ACTIVE" &&
    Number(item.stock_quantity) === 0).length,
  categories: categories.length,
  activeCategories: categories.filter((item) => item.status === "ACTIVE").length
});

const Figure = ({ value, label, to, linkLabel, alert = false }) => (
  <li className={alert && value > 0 ? "is-alert" : undefined}>
    <strong>{value.toLocaleString("vi-VN")}</strong>
    <span>{label}</span>
    <Link to={to}>{linkLabel}</Link>
  </li>
);

const ManagerDashboard = () => {
  const overview = useAccountRequest(getManagerOverview);
  const products = useAccountRequest(getManagementProducts);
  const categories = useAccountRequest(getManagementCategories);
  const loading = products.loading || categories.loading;
  const failed = products.error || categories.error;
  const retry = () => { products.retry(); categories.retry(); overview.retry(); };
  const work = overview.data;
  const stats = products.data && categories.data
    ? countCatalog(products.data, categories.data) : null;

  return (
    <>
      <PageHeader title="Tổng quan quản lý"
        description="Việc cần xử lý hôm nay và số liệu catalog, đọc trực tiếp từ dữ liệu quản lý." />
      <h2>Việc cần xử lý</h2>
      {overview.loading && <p role="status">Đang tải số liệu đơn hàng…</p>}
      {overview.error && <RequestError retry={overview.retry} />}
      {work && (
        <ul className="ledger" aria-label="Việc cần xử lý">
          <Figure value={Number(work.orders.pending_confirmation)} label="Đơn chờ xác nhận" alert
            to="/manager/orders?status=PENDING_CONFIRMATION" linkLabel="Duyệt đơn" />
          <Figure value={Number(work.orders.preparing)} label="Đơn đang chuẩn bị"
            to="/manager/orders?status=PROCESSING" linkLabel="Xem đơn" />
          <Figure value={Number(work.orders.shipping)} label="Đơn đang giao"
            to="/manager/orders?status=SHIPPING" linkLabel="Xem đơn" />
          <Figure value={Number(work.orders.cod_to_collect)} label="Đơn COD đã giao, chưa thu tiền" alert
            to="/manager/orders?status=DELIVERED&payment=UNPAID" linkLabel="Ghi nhận COD" />
          <Figure value={Number(work.orders.today_orders)} label="Đơn tạo hôm nay"
            to="/manager/orders" linkLabel="Mở danh sách đơn" />
          <Figure value={Number(work.catalog.out_of_stock) + Number(work.catalog.low_stock)}
            label={`Sắp hết hoặc hết kho (${Number(work.catalog.out_of_stock)} hết, ${Number(work.catalog.low_stock)} còn từ 1 đến 5)`} alert
            to="/manager/products?status=OUT" linkLabel="Nhập thêm hàng" />
          <Figure value={Number(work.reviews.total)}
            label={`Đánh giá, ${Number(work.reviews.hidden)} đang ẩn`}
            to="/manager/reviews" linkLabel="Kiểm duyệt" />
          <Figure value={Number(work.coupons.active)} label="Mã giảm giá đang chạy"
            to="/manager/coupons" linkLabel="Quản lý mã" />
        </ul>
      )}
      <h2>Catalog</h2>
      {loading && <p role="status">Đang đếm sản phẩm…</p>}
      {!loading && failed && <RequestError retry={retry} />}
      {stats && (
        <ul className="ledger" aria-label="Số liệu catalog">
          <Figure value={stats.total} label="Sản phẩm (mọi trạng thái)"
            to="/manager/products" linkLabel="Mở bảng sản phẩm" />
          <Figure value={stats.active} label="Đang bán"
            to="/manager/products?status=ACTIVE" linkLabel="Xem sản phẩm đang bán" />
          <Figure value={stats.out} label="Đang bán nhưng hết kho" alert
            to="/manager/products?status=OUT" linkLabel="Xem để nhập thêm" />
          <Figure value={stats.categories}
            label={`Danh mục, ${stats.activeCategories} đang hiển thị`}
            to="/manager/categories" linkLabel="Quản lý danh mục" />
        </ul>
      )}
      <h2 className="visually-hidden">Việc thường làm</h2>
      <ul className="task-list">
        <li><Link to="/manager/products/new">Thêm sản phẩm mới <span>Tải ảnh từ máy</span></Link></li>
        <li><Link to="/manager/orders?status=PENDING_CONFIRMATION">Đơn chờ xác nhận <span>Mở danh sách</span></Link></li>
        <li><Link to="/manager/orders?status=DELIVERED&payment=UNPAID">Đơn COD đã giao, chưa thu tiền <span>Ghi nhận COD</span></Link></li>
        <li><Link to="/manager/coupons">Tạo mã giảm giá <span>NOEL10, NOEL20, NOEL50…</span></Link></li>
        <li><Link to="/manager/reviews">Kiểm duyệt đánh giá <span>Ẩn hoặc hiện lại</span></Link></li>
      </ul>
    </>
  );
};

export default ManagerDashboard;
