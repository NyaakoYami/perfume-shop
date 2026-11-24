import { Outlet } from "react-router-dom";
import SiteHeader from "../components/common/SiteHeader";
import SiteFooter from "../components/common/SiteFooter";
import Sidebar from "../components/common/Sidebar";

const links = [
  { to: "/", label: "Trang chủ", end: true },
  { to: "/products", label: "Khám phá nước hoa" },
  { to: "/cart", label: "Giỏ hàng của bạn" },
  { to: "/orders", label: "Đơn hàng của bạn" }
];

const MainLayout = () => (
  <div className="app-shell">
    <a className="skip-link" href="#main-content">Đến nội dung chính</a>
    <SiteHeader />
    <div className="container content-grid">
      <Sidebar title="Khám phá cửa hàng" items={links} />
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
    <SiteFooter />
  </div>
);

export default MainLayout;
