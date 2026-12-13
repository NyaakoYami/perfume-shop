// Buổi 13: thêm (/manager/products/new) và sửa (/manager/products/:id/edit) sản phẩm.
// Khi sửa, gửi kèm expected_stock_quantity = tồn kho lúc mở form; máy chủ trả 409
// nếu tồn kho đã đổi (vd. vừa có đơn hàng) để không ghi đè số mới.
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";
import { RequestError } from "../../components/products/CatalogUI";
import { SelectField, TextArea, TextField } from "../../components/manager/Fields";
import ImageUpload from "../../components/manager/ImageUpload";
import useAccountRequest from "../../hooks/useAccountRequest";
import useAccountAction from "../../hooks/useAccountAction";
import { createProduct, getEditorOptions, getManagementProduct, updateProduct } from "../../services/managerCatalogService";
import { validProductId } from "../../utils/catalogDisplay";
import { categoryStatusLabel, productStatusText, slugify } from "../../utils/managementDisplay";
import { buildProductBody, emptyProduct, toForm } from "../../utils/productForm";

const ProductForm = ({ product, options, onReload }) => {
  const navigate = useNavigate();
  const action = useAccountAction();
  const [form, setForm] = useState(product ? toForm(product) : emptyProduct);
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const disabled = action.busy || action.locked;

  const change = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [field]: value,
      ...(field === "name" && !slugTouched ? { slug: slugify(value) } : {}) }));
    if (field === "slug") setSlugTouched(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (disabled || uploading) return;
    const { body, error: invalid } = buildProductBody(form);
    if (invalid) return setError(invalid);
    setError("");
    const outcome = await action.run((token) => (product
      ? updateProduct(product.id, { ...body, expected_stock_quantity: product.stock_quantity }, token)
      : createProduct(body, token)));
    if (outcome?.ok) {
      navigate("/manager/products", { state: { notice:
        `Đã ${product ? "lưu" : "thêm"} sản phẩm ${outcome.result.sku}.` } });
    }
    return undefined;
  };

  const categories = options.categories.map((item) => ({ value: String(item.id),
    label: item.status === "ACTIVE" ? item.name : `${item.name} (${categoryStatusLabel(item.status)})` }));
  const brands = options.brands.map((item) => ({ value: String(item.id), label: item.name }));
  const statuses = Object.entries(productStatusText).map(([value, label]) => ({ value, label }));

  return (
    <form className="manage-form" onSubmit={submit} noValidate>
      <fieldset disabled={disabled}>
        <legend>Thông tin sản phẩm</legend>
        <div className="field-wide"><TextField label="Tên sản phẩm" value={form.name} maxLength={255} onChange={change("name")} /></div>
        <TextField label="Slug" hint="Tự tạo từ tên, có thể sửa." value={form.slug} maxLength={255} onChange={change("slug")} />
        <TextField label="SKU" value={form.sku} maxLength={50} onChange={change("sku")} />
        <SelectField label="Danh mục" value={form.category_id} onChange={change("category_id")}
          options={[{ value: "", label: "Chọn danh mục" }, ...categories]} />
        <SelectField label="Thương hiệu" value={form.brand_id} onChange={change("brand_id")}
          options={[{ value: "", label: "Không có" }, ...brands]} />
        <div className="field-wide"><TextField label="Mô tả ngắn" value={form.short_description} maxLength={500} onChange={change("short_description")} /></div>
        <div className="field-wide"><TextArea label="Mô tả" rows={5} value={form.description} maxLength={10000} onChange={change("description")} /></div>
      </fieldset>
      <fieldset disabled={disabled}>
        <legend>Giá và kho</legend>
        <TextField label="Giá gốc (VND)" inputMode="decimal" value={form.original_price} onChange={change("original_price")} />
        <TextField label="Giá bán (VND)" inputMode="decimal" value={form.sale_price} onChange={change("sale_price")} />
        <TextField label="Tồn kho" inputMode="numeric" value={form.stock_quantity} onChange={change("stock_quantity")}
          hint={product ? `Lúc mở form: ${product.stock_quantity}. Nếu có đơn mới trong lúc sửa, máy chủ sẽ từ chối lưu.` : undefined} />
        <SelectField label="Trạng thái" value={form.status} onChange={change("status")} options={statuses} />
      </fieldset>
      <fieldset disabled={disabled}>
        <legend>Bộ ảnh</legend>
        <ImageUpload images={form.images} disabled={disabled} onUploading={setUploading}
          onChange={(next) => setForm((current) => ({ ...current,
            images: typeof next === "function" ? next(current.images) : next }))} />
      </fieldset>
      {error && <p role="alert">{error}</p>}
      {action.message && <p role="alert">{action.message}</p>}
      <div className="row-actions">
        <button className="button" type="submit" disabled={disabled || uploading}>
          {uploading ? "Chờ tải ảnh xong…" : action.busy ? "Đang lưu…" : product ? "Lưu thay đổi" : "Thêm sản phẩm"}</button>
        {action.locked && product && <button type="button" onClick={onReload}>Tải lại sản phẩm (bỏ thay đổi)</button>}
        {action.locked && !product && <button type="button" onClick={action.unlock}>Sửa lại form</button>}
        <Link to="/manager/products">Về bảng sản phẩm</Link>
      </div>
    </form>
  );
};

const EditProduct = ({ id, options }) => {
  const [version, setVersion] = useState(0);
  const { data, error, loading, retry } = useAccountRequest(getManagementProduct, `${id}`, version);
  if (loading) return <p role="status">Đang tải sản phẩm…</p>;
  if (error?.response?.status === 404) {
    return <EmptyState title="Không tìm thấy sản phẩm" description="Sản phẩm không tồn tại."
      to="/manager/products" linkLabel="Về bảng sản phẩm" />;
  }
  if (error) return <RequestError retry={retry} />;
  return <ProductForm key={`${data.id}:${version}`} product={data} options={options}
    onReload={() => setVersion((value) => value + 1)} />;
};

const ManagerProductEditor = () => {
  const { id } = useParams();
  const editing = id !== undefined;
  const options = useAccountRequest(getEditorOptions);

  return (
    <>
      <PageHeader title={editing ? "Sửa sản phẩm" : "Thêm sản phẩm"} />
      {editing && !validProductId(id) && <p role="alert">Mã sản phẩm không hợp lệ.</p>}
      {options.loading && <p role="status">Đang tải danh mục và thương hiệu…</p>}
      {options.error && <RequestError retry={options.retry} />}
      {options.data && (editing
        ? validProductId(id) && <EditProduct key={id} id={id} options={options.data} />
        : <ProductForm options={options.data} />)}
    </>
  );
};

export default ManagerProductEditor;
