import { useNavigate, Link } from "react-router-dom";
import PageHeader from "../components/common/PageHeader";
import CheckoutForm from "../components/checkout/CheckoutForm";
import { RequestError } from "../components/products/CatalogUI";
import useAccountRequest from "../hooks/useAccountRequest";
import useAccountAction from "../hooks/useAccountAction";
import { getCart } from "../services/cartService";
import { getCheckoutOptions, createOrder } from "../services/orderService";
import { getAvailableCoupons } from "../services/couponService";
import { priceText } from "../utils/catalogDisplay";

const CheckoutPage = () => {
  const navigate = useNavigate();
  const cart = useAccountRequest(getCart);
  const options = useAccountRequest(getCheckoutOptions);
  const coupons = useAccountRequest(getAvailableCoupons);
  const action = useAccountAction();

  const reload = () => {
    action.unlock();
    cart.retry();
    options.retry();
    coupons.retry();
  };

  const submit = async (body) => {
    const outcome = await action.run((token) => createOrder(body, token));
    if (outcome?.ok) navigate(`/orders/${outcome.result.id}`,
      { replace: true, state: { placed: true } });
  };

  const loading = cart.loading || options.loading;
  const failed = cart.error || options.error;
  const items = cart.data?.items || [];

  return (
    <>
      <PageHeader title="Đặt hàng" />
      <Link to="/cart">Quay lại giỏ hàng</Link>
      {loading && <p role="status">Đang tải thông tin đặt hàng…</p>}
      {!loading && failed && <RequestError retry={reload} />}
      {!loading && !failed && items.length === 0 && (
        <p>Giỏ hàng đang trống. <Link to="/products">Xem sản phẩm</Link></p>
      )}
      {!loading && !failed && items.length > 0 && !cart.data.can_checkout && (
        <p role="alert">Giỏ có sản phẩm không khả dụng. Hãy quay lại giỏ để cập nhật.</p>
      )}
      {!loading && !failed && items.length > 0 && cart.data.can_checkout && (
        <>
          <section aria-label="Sản phẩm đặt mua">
            <h2>Sản phẩm</h2>
            <ul className="order-lines">
              {items.map((item) => (
                <li key={item.id}>
                  {item.name} × {item.quantity}: {priceText(item.total_price)}
                </li>
              ))}
            </ul>
          </section>
          <CheckoutForm options={options.data} items={items}
            subtotal={cart.data.subtotal} busy={action.busy}
            locked={action.locked} message={action.message}
            coupons={coupons.data || []} onSubmit={submit} />
          {action.locked && (
            <button type="button" onClick={reload}>Tải lại giỏ và tùy chọn</button>
          )}
        </>
      )}
    </>
  );
};

export default CheckoutPage;
