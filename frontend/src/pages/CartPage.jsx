import { Link } from "react-router-dom";
import PageHeader from "../components/common/PageHeader";
import CartItem from "../components/cart/CartItem";
import { RequestError } from "../components/products/CatalogUI";
import { priceText } from "../utils/catalogDisplay";
import useCart from "../hooks/useCart";

const CartPage = () => {
  const cart = useCart();
  const data = cart.data;
  const locked = cart.busy || cart.loading || Boolean(cart.error);

  return (
    <>
      <PageHeader title="Giỏ hàng" />
      <Link to="/products">Tiếp tục mua sắm</Link>
      {cart.message && <p role="status">{cart.message}</p>}
      {cart.loading && <p role="status">Đang tải giỏ hàng…</p>}
      {cart.error && <RequestError retry={cart.retry} />}
      {data && data.items.length === 0 && <p>Giỏ hàng đang trống.</p>}
      {data && data.items.length > 0 && (
        <>
          <button type="button" disabled={locked} onClick={cart.retry}>
            Cập nhật giá và tồn kho
          </button>
          <div aria-busy={locked}>
            {data.items.map((item) => (
              <CartItem key={`${item.id}:${item.quantity}`} item={item}
                busy={locked} mutate={cart.mutate} />
            ))}
          </div>
          <section className="cart-summary">
            <h2>Tóm tắt giỏ hàng</h2>
            <p>Tạm tính {priceText(data.subtotal)}</p>
            <p>Chưa gồm phí vận chuyển. Giá được kiểm tra lại khi đặt hàng.</p>
            {!locked && data.can_checkout
              ? <Link className="button" to="/checkout">Chuyển Checkout</Link>
              : <p>Hãy cập nhật hoặc xóa sản phẩm không khả dụng
                và chờ tải xong trước khi tiếp tục.</p>}
          </section>
        </>
      )}
    </>
  );
};

export default CartPage;
