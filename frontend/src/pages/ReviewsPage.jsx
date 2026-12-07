import { useState } from "react";
import PageHeader from "../components/common/PageHeader";
import { RequestError } from "../components/products/CatalogUI";
import ReviewEditor from "../components/reviews/ReviewEditor";
import useAccountRequest from "../hooks/useAccountRequest";
import { getMyReviews } from "../services/commerceService";

const ReviewsPage = () => {
  const [page, setPage] = useState(1);
  const { data, error, loading, retry } = useAccountRequest(getMyReviews, undefined, page);

  return (
    <>
      <PageHeader title="Đánh giá của tôi" />
      {loading && <p role="status">Đang tải đánh giá…</p>}
      {error && <RequestError retry={retry} />}
      {data && data.items.length === 0 && <p>Chưa có đánh giá.</p>}
      {data && data.items.map((review) => (
        <ReviewEditor key={`${review.id}:${review.updated_at}`} review={review} onDone={retry} />
      ))}
      {data && (page > 1 || data.pagination.has_next) && (
        <nav className="catalog-actions" aria-label="Phân trang đánh giá">
          <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>Trang trước</button>
          <span>Trang {page}</span>
          <button type="button" disabled={!data.pagination.has_next} onClick={() => setPage(page + 1)}>Trang sau</button>
        </nav>
      )}
    </>
  );
};

export default ReviewsPage;
