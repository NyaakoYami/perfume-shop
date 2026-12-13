// Buổi 13: tổng quan catalog, đếm từ dữ liệu quản lý (mọi trạng thái).
import { Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import { RequestError } from "../../components/products/CatalogUI";
import useAccountRequest from "../../hooks/useAccountRequest";
import { getManagementCategories, getManagementProducts } from "../../services/managerCatalogService";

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
  const products = useAccountRequest(getManagementProducts);
  const categories = useAccountRequest(getManagementCategories);
  const loading = products.loading || categories.loading;
  const failed = products.error || categories.error;
  const retry = () => { products.retry(); categories.retry(); };
  const stats = products.data && categories.data
    ? countCatalog(products.data, categories.data) : null;

  return (
    <>
      <PageHeader title="Tổng quan quản lý"
        description="Số liệu catalog đọc trực tiếp từ dữ liệu quản lý, gồm cả sản phẩm đang ẩn." />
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
        <li><Link to="/manager/reviews">Kiểm duyệt đánh giá <span>Ẩn hoặc hiện lại</span></Link></li>
      </ul>
    </>
  );
};

export default ManagerDashboard;
