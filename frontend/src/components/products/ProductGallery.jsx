import { useState } from "react";
import { ProductImage } from "./CatalogUI";

const ProductGallery = ({ product }) => {
  const [selected, setSelected] = useState(null);
  // Ảnh lấy từ nguồn ngoài có thể đã bị xóa: ẩn ảnh nhỏ nào không tải được.
  const [broken, setBroken] = useState(() => new Set());
  const images = product.images.filter((image) => !broken.has(image.image_url));
  const primary = images.find((image) => Number(image.is_primary) === 1);
  const active = selected ?? primary?.image_url ??
    product.thumbnail ?? images[0]?.image_url;

  const hide = (url) => setBroken((current) => new Set(current).add(url));

  return (
    <div>
      <ProductImage src={active} alt={product.name} eager />
      {images.length > 1 && (
        <div className="product-gallery-picks" role="group" aria-label="Chọn ảnh">
          {images.map((image, index) => (
            <button key={image.id} type="button"
              aria-pressed={active === image.image_url}
              onClick={() => setSelected(image.image_url)}>
              <img src={image.image_url} alt="" loading="lazy"
                onError={() => hide(image.image_url)} />
              <span className="visually-hidden">Ảnh {index + 1}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductGallery;
