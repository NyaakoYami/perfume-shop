import { Link } from "react-router-dom";
import Snow from "../components/common/Snow";
import ProductCard from "../components/products/ProductCard";
import { Price } from "../components/products/CatalogUI";
import { getBrands, getCategories, getSaleProducts } from "../services/discoveryService";
import useRequest from "../hooks/useRequest";

// Chai nước hoa treo như một bản in trên nền giấy cotton, kèm nhãn như ở phòng tranh.
const HeroPrint = ({ product, loading }) => {
  if (!product) {
    return (
      <figure className="hero-print" aria-busy={loading}>
        <div className="hero-print-mat" />
      </figure>
    );
  }
  return (
    <figure className="hero-print">
      <Link className="hero-print-mat" to={`/products/${product.id}`}
        aria-label={product.name}>
        <img src={product.thumbnail} alt="" fetchPriority="high" />
      </Link>
      <figcaption>
        <span className="hero-print-name">{product.name}</span>
        <span className="hero-print-meta">{product.category_name}</span>
        <Price product={product} />
      </figcaption>
    </figure>
  );
};

const HomePage = () => {
  const sale = useRequest(getSaleProducts, "home-sale");
  const categories = useRequest(getCategories, "home-categories");
  const brands = useRequest(getBrands, "home-brands");
  const [lead, ...rail] = sale.data ?? [];

  return (
    <>
      <section className="home-hero" aria-labelledby="hero-heading">
        <Snow />
        <div className="container home-hero-grid">
          <div className="home-hero-text">
            <h1 id="hero-heading">Giáng sinh ấm áp cùng mùi hương dành riêng cho bạn</h1>
            <p className="lead">Chọn món quà nước hoa nam, nữ và unisex chính hãng cho mùa lễ hội.</p>
            <Link className="button" to="/products">Khám phá nước hoa</Link>
          </div>
          <HeroPrint product={lead} loading={sale.loading} />
        </div>
      </section>

      <section className="home-statement container" aria-label="Thông báo Giáng sinh">
        <p>Mùa Giáng sinh, chọn nước hoa làm quà tặng cho người thân yêu.</p>
      </section>

      <section className="home-gifts container" aria-labelledby="category-heading">
        <h2 id="category-heading">Gợi ý quà tặng</h2>
        {categories.error && <p role="alert">Chưa tải được danh mục.</p>}
        <ol className="gift-rows">
          {(categories.data ?? []).map((category) => (
            <li key={category.id}>
              <h3>
                <Link to={`/products?category=${category.id}`}>{category.name}</Link>
              </h3>
              {category.description && <p>{category.description}</p>}
              <span className="gift-rows-action" aria-hidden="true">Xem sản phẩm</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-sale" aria-labelledby="sale-heading">
        <div className="container home-sale-head">
          <h2 id="sale-heading">Đang giảm giá</h2>
          <Link to="/products?sort=price_desc">Xem tất cả sản phẩm</Link>
        </div>
        {sale.error && <p className="container" role="alert">Chưa tải được sản phẩm.</p>}
        <div className="sale-rail" tabIndex={0} role="region" aria-label="Sản phẩm đang giảm giá">
          {rail.map((product) => (
            <ProductCard key={product.id} product={product} as="h3" />
          ))}
        </div>
      </section>

      <section className="home-brands container" aria-labelledby="brand-heading">
        <h2 id="brand-heading">Thương hiệu</h2>
        {brands.error && <p role="alert">Chưa tải được thương hiệu.</p>}
        <ul className="brand-index">
          {(brands.data ?? []).map((brand) => (
            <li key={brand.id}>
              <Link to={`/products?search=${encodeURIComponent(brand.name)}`}>{brand.name}</Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

export default HomePage;
