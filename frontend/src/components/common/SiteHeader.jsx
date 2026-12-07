import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const publicLinks = [
  { to: "/", label: "Trang chủ", end: true },
  { to: "/products", label: "Sản phẩm" }
];

const customerLinks = [
  { to: "/cart", label: "Giỏ hàng" },
  { to: "/orders", label: "Đơn hàng" },
  { to: "/reviews", label: "Đánh giá của tôi" }
];

const guestLinks = [
  { to: "/login", label: "Đăng nhập" },
  { to: "/register", label: "Đăng ký" }
];

const SiteHeader = () => {
  const { user, signOut } = useAuth();
  const links = [...publicLinks];
  if (!user || user.role === "CUSTOMER") links.push(...customerLinks);
  if (!user) links.push(...guestLinks);
  if (user) links.push({ to: "/profile", label: "Hồ sơ" });
  if (["MANAGER", "ADMIN"].includes(user?.role)) {
    links.push({ to: "/manager", label: "Quản lý" });
  }
  if (user?.role === "ADMIN") {
    links.push({ to: "/admin", label: "Quản trị" });
  }

  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const toggleMenu = () => setMenuOpen((current) => !current);

  const handleSignOut = () => {
    closeMenu();
    signOut();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      closeMenu();
      event.currentTarget.querySelector("button")?.focus();
    }
  };

  return (
    <header className="site-header" onKeyDown={handleKeyDown}>
      <div className="container header-inner">
        <Link className="brand" to="/" onClick={closeMenu}>Yami Perfume</Link>
        <button type="button" className="menu-toggle"
          aria-controls="primary-nav" aria-expanded={menuOpen}
          onClick={toggleMenu}>
          {menuOpen ? "Đóng menu" : "Mở menu"}
        </button>
        <nav id="primary-nav" aria-label="Điều hướng chính"
          className={`primary-nav${menuOpen ? " is-open" : ""}`}>
          {links.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end ?? false}
              className={({ isActive }) => isActive ? "is-active" : ""}
              onClick={closeMenu}>
              {item.label}
            </NavLink>
          ))}
          {user && (
            <button type="button" className="link-button" onClick={handleSignOut}>
              Đăng xuất
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};

export default SiteHeader;
