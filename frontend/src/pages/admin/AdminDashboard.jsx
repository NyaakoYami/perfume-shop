// Buổi 15: tổng quan quản trị - lối vào các việc của Admin (chưa có số liệu thống kê, dự kiến buổi 17).
import { Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import { useAuth } from "../../contexts/AuthContext";

const AdminDashboard = () => {
  const { user } = useAuth();
  return (
    <>
      <PageHeader title="Tổng quan quản trị"
        description={`Xin chào ${user.full_name}. Số liệu doanh thu và đơn hàng sẽ có ở bản sau.`} />
      <ul className="task-list">
        <li><Link to="/admin/users">Quản lý người dùng <span>Tìm, lọc, khóa, đổi vai trò</span></Link></li>
        <li><Link to="/admin/users?status=LOCKED">Tài khoản đang bị khóa <span>Xem và mở khóa</span></Link></li>
        <li><Link to="/admin/managers/new">Tạo tài khoản Manager <span>Cấp quyền quản lý cửa hàng</span></Link></li>
        <li><Link to="/manager">Quản lý bán hàng <span>Sản phẩm, danh mục, đơn hàng</span></Link></li>
      </ul>
    </>
  );
};

export default AdminDashboard;
