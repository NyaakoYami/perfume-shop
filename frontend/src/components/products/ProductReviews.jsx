import { useState } from "react";
import { getReviews } from "../../services/catalogService";
import useRequest from "../../hooks/useRequest";
import { RequestError } from "./CatalogUI";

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
          <p>{Number(data.summary.count) === 0
            ? "Chưa có đánh giá."
            : `${Number(data.summary.average).toFixed(1)}/5 (${data.summary.count} đánh giá)`}</p>
          {data.items.map((review) => (
            <article key={review.id} className="review-item">
              <h3>{review.title || "Đánh giá sản phẩm"}</h3>
              <p>{review.rating}/5</p>
              <p>{review.content}</p>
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
