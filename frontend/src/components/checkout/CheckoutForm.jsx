import { useState } from "react";
import { priceText } from "../../utils/catalogDisplay";
import { buildCheckoutBody } from "../../utils/checkoutBody";

const CheckoutForm = ({ options, items, subtotal, busy, locked, message, onSubmit }) => {
  const [form, setForm] = useState({
    recipient_name: "", recipient_phone: "", shipping_address: "", note: "",
    shipping_method_id: options.shipping_methods[0]
      ? String(options.shipping_methods[0].id) : "",
    payment_method: options.payment_methods[0]?.code || ""
  });
  const [error, setError] = useState("");
  const disabled = busy || locked;

  const change = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const shipping = options.shipping_methods
    .find((method) => String(method.id) === form.shipping_method_id);
  const total = Number(subtotal) + Number(shipping?.base_fee || 0);

  const submit = (event) => {
    event.preventDefault();
    if (disabled) return;
    const { body, error: invalid } = buildCheckoutBody(form, items.map((item) => item.id));
    if (invalid) {
      setError(invalid);
      return;
    }
    setError("");
    onSubmit(body);
  };

  return (
    <form className="checkout-form" onSubmit={submit} noValidate>
      <fieldset disabled={disabled}>
        <legend>Thông tin nhận hàng</legend>
        <label>Người nhận
          <input value={form.recipient_name} maxLength={100} autoComplete="name"
            onChange={change("recipient_name")} />
        </label>
        <label>Số điện thoại
          <input value={form.recipient_phone} inputMode="tel" autoComplete="tel"
            onChange={change("recipient_phone")} />
        </label>
        <label>Địa chỉ giao hàng
          <textarea value={form.shipping_address} rows={3} maxLength={2000}
            onChange={change("shipping_address")} />
        </label>
        <label>Ghi chú (không bắt buộc)
          <textarea value={form.note} rows={2} maxLength={1000}
            onChange={change("note")} />
        </label>
      </fieldset>
      <fieldset disabled={disabled}>
        <legend>Vận chuyển</legend>
        {options.shipping_methods.map((method) => (
          <label key={method.id} className="choice">
            <input type="radio" name="shipping" value={method.id}
              checked={form.shipping_method_id === String(method.id)}
              onChange={change("shipping_method_id")} />
            {method.name}: {priceText(method.base_fee)}
            {method.estimated_days ? ` (${method.estimated_days} ngày)` : ""}
          </label>
        ))}
      </fieldset>
      <fieldset disabled={disabled}>
        <legend>Thanh toán</legend>
        {options.payment_methods.map((method) => (
          <label key={method.code} className="choice">
            <input type="radio" name="payment" value={method.code}
              checked={form.payment_method === method.code}
              onChange={change("payment_method")} />
            {method.name}
          </label>
        ))}
      </fieldset>
      <section className="cart-summary" aria-label="Tóm tắt đơn hàng">
        <p>Tạm tính {priceText(subtotal)}</p>
        <p>Phí vận chuyển {priceText(shipping?.base_fee || 0)}</p>
        <p><strong>Tổng cộng {priceText(total)}</strong></p>
        <p>Giá và tồn kho được máy chủ kiểm tra lại khi đặt hàng.</p>
      </section>
      {error && <p role="alert">{error}</p>}
      {message && <p role="alert">{message}</p>}
      <button className="button" type="submit" disabled={disabled}>
        {busy ? "Đang đặt hàng…" : "Đặt hàng"}
      </button>
    </form>
  );
};

export default CheckoutForm;
