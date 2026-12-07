import { Link } from "react-router-dom";

const SiteFooter = () => (
  <footer className="site-footer">
    <div className="container footer-inner">
      <p>© {new Date().getFullYear()} Yami Perfume – Giáng sinh an lành 🎅</p>
      <nav aria-label="Điều hướng cuối trang">
        <Link to="/">Trang chủ</Link>
        <Link to="/products">Sản phẩm</Link>
      </nav>
    </div>
  </footer>
);

export default SiteFooter;
