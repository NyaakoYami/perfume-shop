// Buổi 15: danh sách người dùng, lọc ở máy chủ, phân trang theo has_next.
import { Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import Pager from "../../components/common/Pager";
import { RequestError } from "../../components/products/CatalogUI";
import AdminUserFilters from "../../components/admin/AdminUserFilters";
import useAccountRequest from "../../hooks/useAccountRequest";
import useUrlFilters from "../../hooks/useUrlFilters";
import { getUsers } from "../../services/adminUserService";
import { dateText } from "../../utils/orderDisplay";
import { roleLabel, userStatusLabel } from "../../utils/managementDisplay";
import { readUserFilters } from "../../utils/managementQuery";

const statusTone = { ACTIVE: "is-good", LOCKED: "is-bad", DISABLED: "is-warn" };

const UserTable = ({ queryKey, page, goTo }) => {
  const { data, error, loading, retry } = useAccountRequest(getUsers, queryKey);
  if (loading) return <p role="status">Đang tải người dùng…</p>;
  if (error) return <RequestError retry={retry} />;
  if (data.items.length === 0) {
    return <p>{page === 1 ? "Không có tài khoản nào khớp bộ lọc." : "Không còn tài khoản ở trang này."}</p>;
  }
  return (
    <>
      <div className="table-scroll">
        <table className="data-table">
          <thead><tr>
            <th scope="col">Họ tên</th><th scope="col">Email</th><th scope="col">Điện thoại</th>
            <th scope="col">Vai trò</th><th scope="col">Trạng thái</th><th scope="col">Ngày tạo</th>
          </tr></thead>
          <tbody>
            {data.items.map((user) => (
              <tr key={user.id}>
                <td><Link to={`/admin/users/${user.id}`}>{user.full_name}</Link></td>
                <td>{user.email}</td>
                <td>{user.phone || "Chưa có"}</td>
                <td>{roleLabel(user.role)}</td>
                <td><span className={`status-tag ${statusTone[user.status] || ""}`}>{userStatusLabel(user.status)}</span></td>
                <td>{dateText(user.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} hasNext={data.pagination.has_next} onPage={goTo} label="Phân trang người dùng" />
    </>
  );
};

const AdminUsersPage = () => {
  const filters = useUrlFilters(readUserFilters);
  return (
    <>
      <PageHeader title="Người dùng" description="Khách hàng, Manager và Admin. Không thể tự đổi quyền của chính mình." />
      <div className="toolbar"><Link className="button" to="/admin/managers/new">Tạo Manager</Link></div>
      <AdminUserFilters key={filters.key ?? "invalid"} query={filters.query} apply={filters.apply} clear={filters.clear} />
      {filters.error
        ? <p role="alert">{filters.error} <button type="button" onClick={filters.clear}>Xóa bộ lọc</button></p>
        : <UserTable queryKey={filters.key} page={filters.page} goTo={filters.goTo} />}
    </>
  );
};

export default AdminUsersPage;
