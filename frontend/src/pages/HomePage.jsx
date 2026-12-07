import { Link } from "react-router-dom";
import PageHeader from "../components/common/PageHeader";

// Nhãn tĩnh để trình bày, chưa phải dữ liệu categories trong CSDL.
const categories = ["Nước hoa nam", "Nước hoa nữ", "Nước hoa unisex"];

const HomePage = () => (
  <>
    <section className="hero">
      <p className="eyebrow">YAMI PERFUME</p>
      <PageHeader title="Giáng sinh ấm áp cùng mùi hương dành riêng cho bạn"
        description="Chọn món quà nước hoa nam, nữ và unisex chính hãng cho mùa lễ hội." />
      <Link className="button" to="/products">Khám phá nước hoa</Link>
    </section>
    <aside className="xmas-banner" aria-label="Thông báo Giáng sinh">
      <p>🎁 Mùa Giáng sinh – chọn nước hoa làm quà tặng cho người thân yêu.</p>
    </aside>
    <section className="home-section" aria-labelledby="category-heading">
      <h2 id="category-heading">Gợi ý quà tặng</h2>
      <div className="card-grid">
        {categories.map((category) => (
          <article className="category-card" key={category}>
            <h3>{category}</h3>
            <p>Tham khảo các mùi hương tại cửa hàng.</p>
            <Link to="/products">Xem sản phẩm</Link>
          </article>
        ))}
      </div>
    </section>
  </>
);

export default HomePage;
