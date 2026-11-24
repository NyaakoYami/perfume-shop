import { useState } from "react";
import { priceText } from "../../utils/catalogDisplay";

const ProductImage = ({ src, alt }) => {
  const [broken, setBroken] = useState("");
  return src && broken !== src
    ? <img className="catalog-image" src={src} alt={alt}
      onError={() => setBroken(src)} />
    : <div className="catalog-image image-missing">Chưa có ảnh</div>;
};

const Price = ({ product }) => (
  <p className="product-price">
    <strong>{priceText(product.sale_price)}</strong>
    {Number(product.original_price) > Number(product.sale_price) && (
      <> <del>{priceText(product.original_price)}</del></>
    )}
  </p>
);

const Stock = ({ quantity }) => (
  <p>{Number(quantity) > 0 ? `Còn ${quantity} sản phẩm` : "Hết hàng"}</p>
);

const RequestError = ({ retry }) => (
  <div className="empty-state">
    <p role="alert">Chưa tải được dữ liệu.</p>
    <button type="button" onClick={retry}>Thử lại</button>
  </div>
);

export { ProductImage, Price, Stock, RequestError };
