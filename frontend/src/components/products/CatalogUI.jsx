import { useState } from "react";
import { priceText } from "../../utils/catalogDisplay";

// eager: ảnh chính của trang (LCP) tải ngay, không lazy.
const ProductImage = ({ src, alt, eager = false }) => {
  const [broken, setBroken] = useState("");
  return src && broken !== src
    ? <div className="catalog-image"><img src={src} alt={alt}
      loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"}
      onError={() => setBroken(src)} /></div>
    : <div className="catalog-image image-missing">Chưa có ảnh</div>;
};

const Price = ({ product }) => {
  const onSale = Number(product.original_price) > Number(product.sale_price);
  return (
    <p className={onSale ? "product-price is-sale" : "product-price"}>
      <strong>{priceText(product.sale_price)}</strong>
      {onSale && <> <del>{priceText(product.original_price)}</del></>}
    </p>
  );
};

const Stock = ({ quantity }) => (
  <p className={Number(quantity) > 0 ? "product-stock" : "product-stock is-out"}>
    {Number(quantity) > 0 ? `Còn ${quantity} sản phẩm` : "Hết hàng"}
  </p>
);

const RequestError = ({ retry }) => (
  <div className="empty-state">
    <p role="alert">Chưa tải được dữ liệu.</p>
    <button type="button" onClick={retry}>Thử lại</button>
  </div>
);

export { ProductImage, Price, Stock, RequestError };
