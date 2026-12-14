// Ô nhập mã giảm giá ở trang đặt hàng: tự viết hoa, áp thử qua máy chủ, gợi ý mã đang chạy.
import { useState } from "react";
import { useAuth, TOKEN_KEY } from "../../contexts/AuthContext";
import { authError } from "../../services/authService";
import { previewCoupon } from "../../services/couponService";
import { couponInput } from "../../utils/orderTotals";
import { priceText } from "../../utils/catalogDisplay";
import { dateText } from "../../utils/orderDisplay";

const offerText = (coupon) => coupon.discount_type === "PERCENT"
  ? `giảm ${Number(coupon.discount_value)}%`
  : `giảm ${priceText(coupon.discount_value)}`;

const CouponBox = ({ items, available, applied, onApplied, disabled }) => {
  const { signOut } = useAuth();
  const [text, setText] = useState(applied?.code || "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const apply = async (code) => {
    if (busy || !code) {
      if (!code) setMessage("Nhập mã giảm giá.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const token = sessionStorage.getItem(TOKEN_KEY);
      const result = await previewCoupon(
        { code, cart_item_ids: items.map((item) => item.id) }, token);
      setText(result.code);
      onApplied(result);
    } catch (error) {
      if (error.response?.status === 401) signOut();
      else setMessage(authError(error));
    } finally {
      setBusy(false);
    }
  };

  const remove = () => {
    setText("");
    setMessage("");
    onApplied(null);
  };

  return (
    <fieldset className="coupon-box" disabled={disabled}>
      <legend>Mã giảm giá</legend>
      <div className="coupon-row">
        <input value={text} aria-label="Mã giảm giá" placeholder="Ví dụ NOEL10"
          autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={50}
          onChange={(event) => { setText(couponInput(event.target.value)); setMessage(""); }}
          onKeyDown={(event) => {
            if (event.key === "Enter") { event.preventDefault(); apply(text); }
          }} />
        <button type="button" onClick={() => apply(text)} disabled={busy}>
          {busy ? "Đang kiểm tra…" : "Áp dụng"}</button>
        {applied && <button type="button" className="link-button" onClick={remove}>Bỏ mã</button>}
      </div>
      {applied && (
        <p role="status">Đã áp mã {applied.code}: giảm {priceText(applied.discount_amount)}.</p>
      )}
      {message && <p role="alert">{message}</p>}
      {available.length > 0 && (
        <ul className="coupon-offers" aria-label="Mã đang có">
          {available.map((coupon) => (
            <li key={coupon.code}>
              <button type="button" onClick={() => apply(coupon.code)}
                disabled={busy || !coupon.can_use}>{coupon.code}</button>
              <span>
                {coupon.can_use
                  ? `${coupon.description || offerText(coupon)}, hết hạn ${dateText(coupon.end_date)}`
                  : `Bạn đã dùng mã này${coupon.usage_per_user === 1 ? " (mỗi khách 1 lần)" : ""}.`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
};

export default CouponBox;
