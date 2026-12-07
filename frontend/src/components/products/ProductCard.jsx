import { Link } from "react-router-dom";
import { ProductImage, Price, Rating, Stock } from "./CatalogUI";

// Cả thẻ bấm được nhờ liên kết ở tiêu đề phủ lên thẻ (::after).
const ProductCard = ({ product, as: Heading = "h2" }) => (
  <article className="catalog-card">
    <ProductImage src={product.thumbnail} alt={product.name} />
    <div className="catalog-card-body">
      <Heading className="catalog-card-title">
        <Link to={`/products/${product.id}`}>{product.name}</Link>
      </Heading>
      {product.category_name && (
        <p className="catalog-card-meta">{product.category_name}</p>
      )}
      <Rating average={product.rating_average} count={product.review_count} compact />
      <Price product={product} />
      <Stock quantity={product.stock_quantity} />
    </div>
  </article>
);

export default ProductCard;
