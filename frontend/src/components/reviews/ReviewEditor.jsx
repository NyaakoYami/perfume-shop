import { useState } from "react";
import useAccountAction from "../../hooks/useAccountAction";
import { updateReview, deleteReview } from "../../services/commerceService";

const ReviewEditor = ({ review, onDone }) => {
  const [rating, setRating] = useState(String(review.rating));
  const [title, setTitle] = useState(review.title || "");
  const [content, setContent] = useState(review.content);
  const [error, setError] = useState("");
  const action = useAccountAction();

  const save = async (event) => {
    event.preventDefault();
    const text = content.trim();
    if (!text || [...text].length > 2000 || [...title.trim()].length > 255) {
      setError("Nội dung từ 1 đến 2000 ký tự, tiêu đề tối đa 255 ký tự.");
      return;
    }
    setError("");
    const body = { rating: Number(rating), content: text, title: title.trim() || null };
    const outcome = await action.run((token) => updateReview(review.id, body, token));
    if (outcome?.ok) onDone();
  };

  const remove = async () => {
    if (!window.confirm("Xóa đánh giá này?")) return;
    const outcome = await action.run((token) => deleteReview(review.id, token));
    if (outcome?.ok) onDone();
  };

  return (
    <form onSubmit={save} className="review-form">
      <fieldset disabled={action.busy || action.locked}>
        <legend>Đánh giá #{review.id}: {review.status === "VISIBLE" ? "Đang hiển thị" : "Đã bị ẩn"}</legend>
        {review.status === "HIDDEN" && review.moderation_reason &&
          <p>Lý do ẩn: {review.moderation_reason}</p>}
        <label>Số sao
          <select value={rating} onChange={(event) => setRating(event.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}/5</option>)}
          </select>
        </label>
        <label>Tiêu đề
          <input value={title} maxLength={255}
            onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label>Nội dung
          <textarea value={content} rows={3} maxLength={2000}
            onChange={(event) => setContent(event.target.value)} />
        </label>
        <button type="submit">Lưu</button>{" "}
        <button type="button" onClick={remove}>Xóa</button>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      {action.message && <p role="alert">{action.message}</p>}
      {action.locked && <button type="button" onClick={onDone}>Tải lại</button>}
    </form>
  );
};

export default ReviewEditor;
