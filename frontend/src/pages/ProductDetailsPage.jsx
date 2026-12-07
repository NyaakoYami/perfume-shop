import { Link, useParams } from "react-router-dom";
import PageHeader from "../components/common/PageHeader";
import AddToCart from "../components/products/AddToCart";
import ProductGallery from "../components/products/ProductGallery";
import ProductReviews from "../components/products/ProductReviews";
import { Price, Rating, Stock, RequestError } from "../components/products/CatalogUI";
import { getProduct } from "../services/catalogService";
import { validProductId } from "../utils/catalogDisplay";
import useRequest from "../hooks/useRequest";
import NotFoundPage from "./NotFoundPage";

const loadProduct = (id, _page, signal) => getProduct(id, signal);

const ProductDetails = ({ id }) => {
  const { data, error, loading, retry } = useRequest(loadProduct, id);

  if (loading) return <p role="status">Đang tải sản phẩm…</p>;
  if (error?.response?.status === 404) return <NotFoundPage />;
  if (error) return <RequestError retry={retry} />;

  return (
    <>
      <Link to="/products">Về danh sách sản phẩm</Link>
      <div className="catalog-detail">
        <ProductGallery product={data} />
        <div className="product-offer">
          <PageHeader title={data.name} description={data.category_name} />
          {Number(data.review_count) > 0 && (
            <a className="rating-link" href="#review-heading">
              <Rating average={data.rating_average} count={data.review_count} />
            </a>
          )}
          <Price product={data} />
          <Stock quantity={data.stock_quantity} />
          {data.short_description && <p>{data.short_description}</p>}
          <AddToCart id={id} stock={data.stock_quantity} />
          <p className="product-sku">Mã SKU: {data.sku}</p>
        </div>
      </div>
      <section className="product-about" aria-labelledby="about-heading">
        <h2 id="about-heading">Mô tả sản phẩm</h2>
        <p className="product-description">
          {data.description || "Chưa có mô tả."}
        </p>
      </section>
      <ProductReviews id={id} />
    </>
  );
};

const ProductDetailsPage = () => {
  const { id } = useParams();
  return validProductId(id)
    ? <ProductDetails key={id} id={id} />
    : <NotFoundPage />;
};

export default ProductDetailsPage;
