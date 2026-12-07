import { Link } from "react-router-dom";

const SiteFooter = () => (
  <footer className="site-footer">
    <div className="container footer-inner">
      <p className="footer-mark">Yami Perfume</p>
      <nav className="footer-links" aria-label="Điều hướng cuối trang">
        <Link to="/">Trang chủ</Link>
        <Link to="/products">Sản phẩm</Link>
      </nav>
      <div className="footer-meta">
        <p>© {new Date().getFullYear()} Yami Perfume. Giáng sinh an lành.</p>
        <p>Dữ liệu và hình ảnh sản phẩm: <a href="https://orchard.vn"
          rel="noreferrer">orchard.vn</a></p>
      </div>
    </div>
  </footer>
);

export default SiteFooter;
