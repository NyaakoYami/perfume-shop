import { Link, Outlet } from "react-router-dom";
import Sidebar from "../components/common/Sidebar";
import SiteFooter from "../components/common/SiteFooter";
import { useAuth } from "../contexts/AuthContext";

const WorkspaceLayout = ({ title, basePath }) => {
  const { user, signOut } = useAuth();
  const managerLinks = [
    { to: "/manager/products", label: "Sản phẩm" },
    { to: "/manager/categories", label: "Danh mục", end: true },
    { to: "/manager/orders", label: "Đơn hàng" },
    { to: "/manager/coupons", label: "Mã giảm giá", end: true },
    { to: "/manager/reviews", label: "Kiểm duyệt đánh giá", end: true }
  ];
  const isAdmin = user?.role === "ADMIN";
  const areaLinks = {
    // Admin thấy đủ chức năng quản trị lẫn bán hàng ở cả hai khu vực.
    "/manager": isAdmin
      ? [...managerLinks, { to: "/admin", label: "Quản trị hệ thống", end: true }]
      : managerLinks,
    "/admin": [
      { to: "/admin/users", label: "Người dùng" },
      { to: "/admin/managers/new", label: "Tạo Manager", end: true },
      ...managerLinks
    ]
  };
  const links = [
    { to: basePath, label: "Tổng quan", end: true },
    ...(areaLinks[basePath] ?? []),
    { to: "/profile", label: "Hồ sơ", end: true },
    { to: "/", label: "Về cửa hàng", end: true }
  ];

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Đến nội dung chính</a>
      <header className="workspace-header">
        <div className="container workspace-bar">
          <Link className="brand" to="/">Yami Perfume</Link>
          <p>{title}</p>
          <button type="button" className="link-button" onClick={signOut}>Đăng xuất</button>
        </div>
      </header>
      <div className="container content-grid">
        <Sidebar title={title} items={links} />
        <main id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <SiteFooter />
    </div>
  );
};

export default WorkspaceLayout;
