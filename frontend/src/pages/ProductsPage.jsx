import { useSearchParams } from "react-router-dom";
import PageHeader from "../components/common/PageHeader";
import ProductFilters from "../components/products/ProductFilters";
import ProductCard from "../components/products/ProductCard";
import { RequestError } from "../components/products/CatalogUI";
import { searchProducts, getCategories } from "../services/discoveryService";
import { readQuery } from "../utils/discoveryQuery";
import useRequest from "../hooks/useRequest";

const ProductResults = ({ query, apply }) => {
  const key = query.toString();
  const page = Number(query.get("page") ?? 1);
  const products = useRequest(searchProducts, key);
  const categories = useRequest(getCategories, null);
  const data = products.data;

  const go = (target) => {
    const next = new URLSearchParams(query);
    next.set("page", String(target));
    apply(next);
  };

  return (
    <>
      {/* key gồm trạng thái tải danh mục để select nhận lại defaultValue khi có đủ option. */}
      <ProductFilters key={`${key}|${categories.loading}`} query={query} apply={apply}
        categories={categories.data ?? []}
        categoriesLoading={categories.loading} />
      {categories.error && (
        <section>
          <p>Chưa tải được danh mục. Các bộ lọc khác vẫn dùng được.</p>
          <RequestError retry={categories.retry} />
        </section>
      )}
      {products.loading && <p role="status">Đang tìm sản phẩm…</p>}
      {products.error && <RequestError retry={products.retry} />}
      {data && <p>Tìm thấy {data.pagination.total} sản phẩm.</p>}
      {data && data.data.length === 0 && (
        <section className="empty-state">
          <p>Không có sản phẩm ở trang này.</p>
          {page > 1 && <button type="button" onClick={() => go(1)}>
            Về trang đầu
          </button>}
          <p>Thử đổi từ khóa hoặc xóa bộ lọc.</p>
        </section>
      )}
      {data && data.data.length > 0 && (
        <>
          <div className="catalog-grid">
            {data.data.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <nav className="catalog-actions" aria-label="Phân trang sản phẩm">
            <button type="button" disabled={!data.pagination.hasPreviousPage}
              onClick={() => go(page - 1)}>Trang trước</button>
            <span>Trang {page} / {data.pagination.totalPages}</span>
            <button type="button"
              disabled={!data.pagination.hasNextPage || page >= 1000000}
              onClick={() => go(page + 1)}>Trang sau</button>
          </nav>
        </>
      )}
    </>
  );
};

const ProductsPage = () => {
  const [params, setParams] = useSearchParams();
  let query;
  let message;

  try {
    query = readQuery(params);
  } catch (error) {
    message = error.message;
  }

  return (
    <>
      <PageHeader title="Tìm kiếm nước hoa" />
      {message ? (
        <section className="empty-state">
          <p role="alert">{message}</p>
          <button type="button" onClick={() => setParams({})}>Xóa bộ lọc</button>
        </section>
      ) : <ProductResults query={query} apply={setParams} />}
    </>
  );
};

export default ProductsPage;
