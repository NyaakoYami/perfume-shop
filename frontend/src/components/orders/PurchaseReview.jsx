import { useState } from "react";
import useAccountAction from "../../hooks/useAccountAction";
import { createReview } from "../../services/orderService";

const PurchaseReview = ({ item, onDone }) => {
  const [rating, setRating] = useState("5");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const action = useAccountAction();

  if (item.review_id) {
    return <p>Đã đánh giá {item.review_rating}/5. Quản lý tại “Đánh giá của tôi”.</p>;
  }

  const submit = async (event) => {
    event.preventDefault();
    const text = content.trim();
    if (!text || [...text].length > 2000) {
      setError("Nhập nội dung đánh giá (tối đa 2000 ký tự).");
      return;
    }
    if ([...title.trim()].length > 255) {
      setError("Tiêu đề tối đa 255 ký tự.");
      return;
    }
    setError("");
    const body = { order_item_id: item.id, rating: Number(rating), content: text,
      title: title.trim() || null };
    const outcome = await action.run((token) =>
      createReview(item.product_id, body, token));
    if (outcome?.ok) onDone();
  };

  return (
    <form onSubmit={submit} className="review-form">
      <fieldset disabled={action.busy || action.locked}>
        <legend>Đánh giá {item.product_name}</legend>
        <label>Số sao
          <select value={rating} onChange={(event) => setRating(event.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}/5</option>)}
          </select>
        </label>
        <label>Tiêu đề (không bắt buộc)
          <input value={title} maxLength={255}
            onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label>Nội dung
          <textarea value={content} rows={3} maxLength={2000}
            onChange={(event) => setContent(event.target.value)} />
        </label>
        <button type="submit">{action.busy ? "Đang gửi…" : "Gửi đánh giá"}</button>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      {action.message && <p role="alert">{action.message}</p>}
      {action.locked && <button type="button" onClick={onDone}>Tải lại đơn hàng</button>}
    </form>
  );
};

export default PurchaseReview;
