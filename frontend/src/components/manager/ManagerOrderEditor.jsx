// Manager sửa đơn chưa xử lý: tăng/giảm số lượng, bỏ hoặc thêm sản phẩm khác,
// áp hoặc gỡ mã giảm giá. Máy chủ tính lại tiền hàng, giảm giá, VAT, tồn kho.
import { useState } from "react";
import useAccountAction from "../../hooks/useAccountAction";
import { editOrderItems, searchProductsForOrder } from "../../services/managerOrderService";
import { priceText } from "../../utils/catalogDisplay";
import { canCancel } from "../../utils/orderDisplay";
import { couponInput, fromCents, toCents } from "../../utils/orderTotals";

const MAX_QUANTITY = 1000;

const initialLines = (order) => order.items.map((item) => ({
  product_id: item.product_id, name: item.product_name,
  unit_price: item.unit_price, quantity: String(item.quantity), isNew: false
}));

const ManagerOrderEditor = ({ order, onDone }) => {
  const action = useAccountAction();
  const [lines, setLines] = useState(() => initialLines(order));
  const [coupon, setCoupon] = useState(order.coupon_code || "");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const disabled = action.busy || action.locked;

  if (!canCancel(order)) {
    return <p>Đơn đã vào bước xử lý hoặc đã thanh toán nên không sửa được.</p>;
  }

  const setQuantity = (productId, value) => setLines((current) => current.map((line) =>
    line.product_id === productId ? { ...line, quantity: value.replace(/\D/g, "").slice(0, 4) } : line));
  const step = (productId, delta) => setLines((current) => current.map((line) =>
    line.product_id === productId
      ? { ...line, quantity: String(Math.min(MAX_QUANTITY, Math.max(1, (Number(line.quantity) || 0) + delta))) }
      : line));
  const remove = (productId) => setLines((current) => current.filter((line) => line.product_id !== productId));

  const add = (product) => setLines((current) => {
    if (current.some((line) => line.product_id === product.id)) {
      return current.map((line) => line.product_id === product.id
        ? { ...line, quantity: String(Math.min(MAX_QUANTITY, (Number(line.quantity) || 0) + 1)) } : line);
    }
    return [...current, { product_id: product.id, name: product.name,
      unit_price: product.sale_price, quantity: "1", isNew: true }];
  });

  const search = async (event) => {
    event.preventDefault();
    const text = query.trim();
    if (!text) return;
    setSearching(true);
    setError("");
    try {
      setResults(await searchProductsForOrder(text));
    } catch {
      setError("Không tìm được sản phẩm. Hãy thử lại.");
    } finally {
      setSearching(false);
    }
  };

  const subtotal = lines.reduce((sum, line) =>
    sum + toCents(line.unit_price) * BigInt(Number(line.quantity) || 0), 0n);

  const reset = () => {
    setLines(initialLines(order));
    setCoupon(order.coupon_code || "");
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    if (disabled) return;
    if (lines.length === 0) return setError("Đơn cần ít nhất một sản phẩm. Muốn bỏ cả đơn hãy dùng Hủy đơn.");
    const bad = lines.find((line) => !/^[1-9]\d{0,3}$/.test(line.quantity) || Number(line.quantity) > MAX_QUANTITY);
    if (bad) return setError(`Số lượng của "${bad.name}" phải từ 1 đến ${MAX_QUANTITY}.`);
    const body = { items: lines.map((line) => ({ product_id: line.product_id, quantity: Number(line.quantity) })) };
    if (coupon !== (order.coupon_code || "")) body.coupon_code = coupon || null;
    setError("");
    const outcome = await action.run((token) => editOrderItems(order.id, body, token));
    if (outcome?.ok) onDone();
    return outcome;
  };

  return (
    <section className="action-panel order-editor" aria-labelledby="order-edit">
      <h2 id="order-edit">Sửa đơn hàng</h2>
      <p>Dòng cũ giữ giá lúc đặt, sản phẩm mới lấy giá hiện tại. Tồn kho, giảm giá và VAT 8% được tính lại khi lưu.</p>
      <form onSubmit={submit} noValidate>
        <fieldset disabled={disabled}>
          <legend>Sản phẩm trong đơn</legend>
          <ul className="edit-lines">
            {lines.map((line) => (
              <li key={line.product_id}>
                <span className="edit-name">{line.name}{line.isNew ? " (mới)" : ""}
                  <small> {priceText(line.unit_price)}</small></span>
                <span className="edit-qty">
                  <button type="button" aria-label={`Giảm số lượng ${line.name}`}
                    onClick={() => step(line.product_id, -1)}>−</button>
                  <input inputMode="numeric" value={line.quantity} aria-label={`Số lượng ${line.name}`}
                    onChange={(event) => setQuantity(line.product_id, event.target.value)} />
                  <button type="button" aria-label={`Tăng số lượng ${line.name}`}
                    onClick={() => step(line.product_id, 1)}>+</button>
                </span>
                <button type="button" className="link-button"
                  onClick={() => remove(line.product_id)}>Bỏ</button>
              </li>
            ))}
          </ul>
          <p>Tiền hàng tạm tính: <strong>{priceText(fromCents(subtotal))}</strong></p>
        </fieldset>

        <fieldset disabled={disabled}>
          <legend>Thêm sản phẩm khác</legend>
          <div className="coupon-row">
            <input value={query} placeholder="Tên hoặc SKU" aria-label="Tìm sản phẩm"
              maxLength={100} onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Enter") search(event); }} />
            <button type="button" onClick={search} disabled={searching}>{searching ? "Đang tìm…" : "Tìm"}</button>
          </div>
          {results && results.length === 0 && <p>Không thấy sản phẩm phù hợp.</p>}
          {results && results.length > 0 && (
            <ul className="edit-results">
              {results.map((product) => (
                <li key={product.id}>
                  <span>{product.name} <small>{priceText(product.sale_price)}, kho {product.stock_quantity}</small></span>
                  <button type="button" disabled={Number(product.stock_quantity) < 1}
                    onClick={() => add(product)}>Thêm</button>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        <fieldset disabled={disabled}>
          <legend>Mã giảm giá</legend>
          <div className="coupon-row">
            <input value={coupon} placeholder="Ví dụ NOEL10" aria-label="Mã giảm giá của đơn"
              autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={50}
              onChange={(event) => setCoupon(couponInput(event.target.value))} />
            {coupon && <button type="button" className="link-button" onClick={() => setCoupon("")}>Gỡ mã</button>}
          </div>
          <small>{order.coupon_code
            ? `Đơn đang dùng mã ${order.coupon_code}. Xóa ô này để gỡ mã, nhập mã khác để đổi.`
            : "Đơn chưa có mã. Nhập mã để áp, máy chủ kiểm tra điều kiện khi lưu."}</small>
        </fieldset>

        {error && <p role="alert">{error}</p>}
        {action.message && <p role="alert">{action.message}</p>}
        <div className="row-actions">
          <button type="submit" disabled={disabled}>{action.busy ? "Đang lưu…" : "Lưu thay đổi đơn"}</button>
          <button type="button" className="link-button" disabled={disabled} onClick={reset}>Hoàn tác</button>
          {action.locked && <button type="button" onClick={() => { action.unlock(); onDone(); }}>Tải lại đơn hàng</button>}
        </div>
      </form>
    </section>
  );
};

export default ManagerOrderEditor;
