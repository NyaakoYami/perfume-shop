import { useState } from "react";
import { Link } from "react-router-dom";
import { ProductImage } from "../products/CatalogUI";
import { priceText } from "../../utils/catalogDisplay";
import { updateCartItem, removeCartItem } from "../../services/cartService";

const CartItem = ({ item, busy, mutate }) => {
  const [quantity, setQuantity] = useState(String(item.quantity));
  const [error, setError] = useState("");

  const save = (event) => {
    event.preventDefault();
    const text = quantity.trim();
    if (/^0+$/.test(text)) {
      setError("Số lượng nhập tối thiểu là 1.");
      return;
    }
    if (!/^[1-9]\d*$/.test(text) || Number(text) > 2147483647) {
      setError("Số lượng phải là số nguyên từ 1 đến 2147483647.");
      return;
    }
    setError("");
    mutate((token) => updateCartItem(item.id, Number(text), token));
  };

  return (
    <article className="cart-item">
      <ProductImage src={item.thumbnail} alt={item.name} />
      <div>
        <h2><Link to={`/products/${item.product_id}`}>{item.name}</Link></h2>
        <p>SKU {item.sku}</p>
        <p>Đơn giá {priceText(item.unit_price)}</p>
        <p>Thành tiền {priceText(item.total_price)}</p>
        <p>Tồn kho hiện tại {item.stock_quantity}</p>
        {!item.available && <p role="alert">{item.reason}</p>}
        <form onSubmit={save}>
          <fieldset disabled={busy} className="cart-controls">
            <label>Số lượng của {item.name}
              <input inputMode="numeric" value={quantity}
                onChange={(event) => setQuantity(event.target.value)} />
            </label>
            <button type="submit">Cập nhật</button>
            <button type="button"
              onClick={() => mutate((token) => removeCartItem(item.id, token))}>
              Xóa
            </button>
          </fieldset>
        </form>
        {error && <p role="alert">{error}</p>}
      </div>
    </article>
  );
};

export default CartItem;
