// Buổi 15: chi tiết một tài khoản và thao tác phân quyền.
import { Link, useParams } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { RequestError } from "../../components/products/CatalogUI";
import AdminUserActions from "../../components/admin/AdminUserActions";
import { useAuth } from "../../contexts/AuthContext";
import useAccountRequest from "../../hooks/useAccountRequest";
import { getUser } from "../../services/adminUserService";
import { validProductId } from "../../utils/catalogDisplay";
import { dateText } from "../../utils/orderDisplay";
import { roleLabel, userStatusLabel } from "../../utils/managementDisplay";

const UserDetails = ({ id }) => {
  const { user: me } = useAuth();
  const { data: user, error, loading, retry } = useAccountRequest(getUser, id);
  if (loading) return <p role="status">Đang tải tài khoản…</p>;
  if (error?.response?.status === 404) {
    return <EmptyState title="Không tìm thấy tài khoản" description="Tài khoản không tồn tại."
      to="/admin/users" linkLabel="Về danh sách người dùng" />;
  }
  if (error) return <RequestError retry={retry} />;

  return (
    <>
      <PageHeader title={user.full_name} />
      <dl className="detail-list">
        <dt>Email</dt><dd>{user.email}</dd>
        <dt>Điện thoại</dt><dd>{user.phone || "Chưa có"}</dd>
        <dt>Vai trò</dt><dd>{roleLabel(user.role)}</dd>
        <dt>Trạng thái</dt><dd>{userStatusLabel(user.status)}</dd>
        <dt>Số đơn đã đặt</dt><dd>{user.order_count}</dd>
        <dt>Ngày tạo</dt><dd>{dateText(user.created_at)}</dd>
        <dt>Cập nhật</dt><dd>{dateText(user.updated_at)}</dd>
      </dl>
      <AdminUserActions key={`${user.role}:${user.status}`} user={user}
        isSelf={me.id === user.id} onDone={retry} />
    </>
  );
};

const AdminUserDetailsPage = () => {
  const { id } = useParams();
  return (
    <>
      <Link to="/admin/users">Danh sách người dùng</Link>
      {validProductId(id) ? <UserDetails key={id} id={id} />
        : <p role="alert">Mã tài khoản không hợp lệ.</p>}
    </>
  );
};

export default AdminUserDetailsPage;
