import { Outlet, useLocation } from "react-router-dom";
import SiteHeader from "../components/common/SiteHeader";
import SiteFooter from "../components/common/SiteFooter";
import SnowFall from "../components/common/SnowFall";

// Trang chủ dùng các dải tràn lề nên tự đặt container cho từng phần;
// các trang còn lại nằm trong một container chung.
const MainLayout = () => {
  const { pathname } = useLocation();
  const flush = pathname === "/";

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Đến nội dung chính</a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}
        className={flush ? "app-main app-main--flush" : "app-main"}>
        {flush ? <Outlet /> : <div className="container"><Outlet /></div>}
      </main>
      <SiteFooter />
      <SnowFall />
    </div>
  );
};

export default MainLayout;
