import { useState } from "react";
import { getReviews } from "../../services/catalogService";
import useRequest from "../../hooks/useRequest";
import { Rating, RequestError } from "./CatalogUI";

const dateText = (value) => new Date(value).toLocaleDateString("vi-VN",
  { day: "numeric", month: "numeric", year: "numeric" });

const ProductReviews = ({ id }) => {
  const [page, setPage] = useState(1);
  const { data, error, loading, retry } = useRequest(getReviews, id, page);

  return (
    <section className="product-reviews" aria-labelledby="review-heading">
      <h2 id="review-heading">Đánh giá</h2>
      {loading && <p role="status">Đang tải đánh giá…</p>}
      {error && <RequestError retry={retry} />}
      {data && (
        <>
          <div className="review-summary">
            <Rating average={data.summary.average} count={data.summary.count} />
          </div>
          {data.items.map((review) => (
            <article key={review.id} className="review-item">
              <p className="rating">
                <span className="rating-stars" style={{ "--rating": review.rating }}
                  aria-hidden="true" />
                <span className="visually-hidden">{review.rating} trên 5 sao</span>
              </p>
              <h3>{review.title || "Đánh giá sản phẩm"}</h3>
              <p>{review.content}</p>
              <p className="review-meta">
                {review.reviewer_name}, {dateText(review.created_at)}
              </p>
            </article>
          ))}
          {(page > 1 || data.pagination.has_next) && (
            <nav className="catalog-actions" aria-label="Phân trang đánh giá">
              <button type="button" disabled={page === 1}
                onClick={() => setPage(page - 1)}>Trang trước</button>
              <span>Trang {page}</span>
              <button type="button" disabled={!data.pagination.has_next || page >= 1000000}
                onClick={() => setPage(page + 1)}>Trang sau</button>
            </nav>
          )}
        </>
      )}
    </section>
  );
};

export default ProductReviews;
