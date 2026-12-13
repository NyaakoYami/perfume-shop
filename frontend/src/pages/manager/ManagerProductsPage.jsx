// Buổi 13: bảng sản phẩm mọi trạng thái. API trả cả danh sách nên tìm,
// lọc và chia trang làm ở trình duyệt; bộ lọc nằm trên URL.
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import Pager from "../../components/common/Pager";
import { RequestError } from "../../components/products/CatalogUI";
import useAccountRequest from "../../hooks/useAccountRequest";
import useAccountAction from "../../hooks/useAccountAction";
import useUrlFilters from "../../hooks/useUrlFilters";
import { changeProductStatus, discontinueProduct, getManagementProducts } from "../../services/managerCatalogService";
import { priceText } from "../../utils/catalogDisplay";
import { productStatusLabel } from "../../utils/managementDisplay";
import { readProductFilters, submitFilters } from "../../utils/managementQuery";

const PAGE_SIZE = 20;
const tone = { ACTIVE: "is-good", INACTIVE: "is-warn", DISCONTINUED: "is-bad" };

const matches = (product, query) => {
  const q = (query.get("q") || "").toLowerCase();
  const status = query.get("status");
  if (q && !product.name.toLowerCase().includes(q) && !product.sku.toLowerCase().includes(q)) {
    return false;
  }
  if (status === "OUT") return product.status === "ACTIVE" && Number(product.stock_quantity) === 0;
  return !status || product.status === status;
};

const Thumb = ({ src }) => {
  const [broken, setBroken] = useState(false);
  return src && !broken
    ? <img className="thumb" src={src} alt="" loading="lazy" onError={() => setBroken(true)} />
    : <span className="thumb image-missing">Chưa có</span>;
};

const StatusActions = ({ product, onDone }) => {
  const action = useAccountAction();
  const run = async (operation) => {
    const outcome = await action.run(operation);
    if (outcome?.ok) onDone();
  };
  const set = (status) => run((token) => changeProductStatus(product.id, status, token));
  const stop = () => {
    if (window.confirm(`Ngừng kinh doanh "${product.name}"? Khách sẽ không còn thấy sản phẩm.`)) {
      run((token) => discontinueProduct(product.id, token));
    }
  };
  const disabled = action.busy || action.locked;

  return (
    <div className="row-actions">
      <Link to={`/manager/products/${product.id}/edit`}>Sửa</Link>
      {product.status === "ACTIVE" && <button type="button" disabled={disabled} onClick={() => set("INACTIVE")}>Tạm ẩn</button>}
      {product.status !== "ACTIVE" && <button type="button" disabled={disabled} onClick={() => set("ACTIVE")}>
        {product.status === "DISCONTINUED" ? "Khôi phục" : "Mở bán"}</button>}
      {product.status !== "DISCONTINUED" && <button type="button" disabled={disabled} onClick={stop}>Ngừng bán</button>}
      {action.message && <p role="alert">{action.message}</p>}
      {action.locked && <button type="button" onClick={() => { action.unlock(); onDone(); }}>Tải lại</button>}
    </div>
  );
};

const Filters = ({ query, apply, clear }) => {
  const [message, setMessage] = useState("");
  return (
    <form className="shopping-filters is-compact" aria-label="Lọc sản phẩm"
      onSubmit={(event) => submitFilters(event, readProductFilters, apply, setMessage)}>
      <label>Tìm theo tên hoặc SKU
        <input name="q" maxLength={100} defaultValue={query?.get("q") ?? ""} />
      </label>
      <label>Trạng thái
        <select name="status" defaultValue={query?.get("status") ?? ""}>
          <option value="">Tất cả</option>
          <option value="ACTIVE">Đang bán</option>
          <option value="OUT">Đang bán, hết kho</option>
          <option value="INACTIVE">Tạm ẩn</option>
          <option value="DISCONTINUED">Ngừng kinh doanh</option>
        </select>
      </label>
      <div className="catalog-actions">
        <button type="submit">Lọc</button>
        <button type="button" onClick={clear}>Xóa bộ lọc</button>
      </div>
      {message && <p role="alert">{message}</p>}
    </form>
  );
};

const ManagerProductsPage = () => {
  const { state } = useLocation();
  const filters = useUrlFilters(readProductFilters);
  const { data, error, loading, retry } = useAccountRequest(getManagementProducts);
  const rows = data && filters.query ? data.filter((item) => matches(item, filters.query)) : [];
  const start = (filters.page - 1) * PAGE_SIZE;
  const visible = rows.slice(start, start + PAGE_SIZE);

  return (
    <>
      <PageHeader title="Sản phẩm" description="Mọi trạng thái, kể cả sản phẩm đang ẩn hoặc ngừng kinh doanh." />
      <div className="toolbar">
        {state?.notice && <p className="notice" role="status">{state.notice}</p>}
        <Link className="button" to="/manager/products/new">Thêm sản phẩm</Link>
      </div>
      <Filters key={filters.key ?? "invalid"} query={filters.query} apply={filters.apply} clear={filters.clear} />
      {filters.error && <p role="alert">{filters.error} <button type="button" onClick={filters.clear}>Xóa bộ lọc</button></p>}
      {loading && <p role="status">Đang tải sản phẩm…</p>}
      {error && <RequestError retry={retry} />}
      {data && filters.query && (
        <>
          <p role="status">{rows.length.toLocaleString("vi-VN")} sản phẩm khớp bộ lọc.</p>
          {visible.length > 0 && (
            <div className="table-scroll">
              <table className="data-table">
                <thead><tr>
                  <th scope="col"><span className="visually-hidden">Ảnh</span></th>
                  <th scope="col">Sản phẩm</th><th scope="col">SKU</th>
                  <th scope="col" className="num">Giá bán</th><th scope="col" className="num">Tồn kho</th>
                  <th scope="col">Trạng thái</th><th scope="col">Thao tác</th>
                </tr></thead>
                <tbody>
                  {visible.map((product) => (
                    <tr key={`${product.id}:${product.status}`}>
                      <td><Thumb src={product.thumbnail} /></td>
                      <td><span className="cell-title">{product.name}<small>{product.category_name}</small></span></td>
                      <td>{product.sku}</td>
                      <td className="num">{priceText(product.sale_price)}</td>
                      <td className="num">{product.stock_quantity}</td>
                      <td><span className={`status-tag ${tone[product.status] || ""}`}>{productStatusLabel(product.status)}</span></td>
                      <td><StatusActions product={product} onDone={retry} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pager page={filters.page} hasNext={start + PAGE_SIZE < rows.length}
            onPage={filters.goTo} label="Phân trang sản phẩm" />
        </>
      )}
    </>
  );
};

export default ManagerProductsPage;
