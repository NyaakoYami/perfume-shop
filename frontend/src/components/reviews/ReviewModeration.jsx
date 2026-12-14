import { useState } from "react";
import { Link } from "react-router-dom";
import { orderLabel } from "../../utils/orderDisplay";
import useAccountRequest from "../../hooks/useAccountRequest";
import useAccountAction from "../../hooks/useAccountAction";
import { getManagementReviews, moderateReview } from "../../services/commerceService";
import { RequestError } from "../products/CatalogUI";

const Row = ({ review, onDone }) => {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const action = useAccountAction();
  const hidden = review.status === "HIDDEN";

  const submit = async () => {
    const text = reason.trim();
    if (!hidden && (!text || [...text].length > 1000)) {
      setError("Nhập lý do ẩn (tối đa 1000 ký tự).");
      return;
    }
    setError("");
    const body = hidden ? { status: "VISIBLE" } : { status: "HIDDEN", reason: text };
    const outcome = await action.run((token) => moderateReview(review.id, body, token));
    if (outcome?.ok) onDone();
  };

  return (
    <article className="order-card">
      <h3>Đánh giá #{review.id}, {review.rating}/5, {hidden ? "đang ẩn" : "đang hiển thị"}</h3>
      <p className="review-source">
        Sản phẩm: {review.product_name}. Khách: {review.customer_name} ({review.customer_email}).
        {" "}Đơn đã mua: <Link to={`/manager/orders/${review.order_id}`}>{review.order_code}</Link>
        {" "}({orderLabel(review.order_status)})
      </p>
      {review.title && <p><strong>{review.title}</strong></p>}
      <p>{review.content}</p>
      <fieldset disabled={action.busy || action.locked}>
        {!hidden && (
          <label>Lý do ẩn
            <input value={reason} maxLength={1000}
              onChange={(event) => setReason(event.target.value)} />
          </label>
        )}
        <button type="button" onClick={submit}>{hidden ? "Hiện lại" : "Ẩn đánh giá"}</button>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      {action.message && <p role="alert">{action.message}</p>}
      {action.locked && <button type="button" onClick={onDone}>Tải lại</button>}
    </article>
  );
};

const ReviewModeration = () => {
  const [page, setPage] = useState(1);
  const { data, error, loading, retry } = useAccountRequest(getManagementReviews, undefined, page);

  return (
    <section>
      {loading && <p role="status">Đang tải đánh giá…</p>}
      {error && <RequestError retry={retry} />}
      {data && data.items.length === 0 && <p>Chưa có đánh giá.</p>}
      {data && data.items.map((review) => (
        <Row key={`${review.id}:${review.status}`} review={review} onDone={retry} />
      ))}
      {data && (page > 1 || data.pagination.has_next) && (
        <nav className="catalog-actions" aria-label="Phân trang">
          <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>Trang trước</button>
          <span>Trang {page}</span>
          <button type="button" disabled={!data.pagination.has_next} onClick={() => setPage(page + 1)}>Trang sau</button>
        </nav>
      )}
    </section>
  );
};

export default ReviewModeration;
