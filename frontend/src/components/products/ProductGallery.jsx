import { useState } from "react";
import { ProductImage } from "./CatalogUI";

const ProductGallery = ({ product }) => {
  const [selected, setSelected] = useState(null);
  const images = product.images;
  const primary = images.find((image) => Number(image.is_primary) === 1);
  const active = selected ?? primary?.image_url ??
    product.thumbnail ?? images[0]?.image_url;

  return (
    <div>
      <ProductImage src={active} alt={product.name} />
      {images.length > 1 && (
        <div className="catalog-actions" role="group" aria-label="Chọn ảnh">
          {images.map((image, index) => (
            <button key={image.id} type="button"
              aria-pressed={active === image.image_url}
              onClick={() => setSelected(image.image_url)}>
              Ảnh {index + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductGallery;
