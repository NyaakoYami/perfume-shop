import { Link } from "react-router-dom";
import { ProductImage, Price, Stock } from "./CatalogUI";

const ProductCard = ({ product }) => (
  <article className="catalog-card">
    <ProductImage src={product.thumbnail} alt={product.name} />
    <h2><Link to={`/products/${product.id}`}>{product.name}</Link></h2>
    <Price product={product} />
    <Stock quantity={product.stock_quantity} />
  </article>
);

export default ProductCard;
