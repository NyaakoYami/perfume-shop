// Buổi 13: danh mục ACTIVE và INACTIVE; thêm, sửa, xóa. Danh mục đang có sản phẩm
// thì máy chủ trả 409, trang gợi ý chuyển sang Tạm ẩn thay vì xóa.
import { Fragment, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { RequestError } from "../../components/products/CatalogUI";
import { SelectField, TextArea, TextField } from "../../components/manager/Fields";
import useAccountRequest from "../../hooks/useAccountRequest";
import useAccountAction from "../../hooks/useAccountAction";
import { createCategory, deleteCategory, getManagementCategories, updateCategory } from "../../services/managerCatalogService";
import { categoryStatusLabel, categoryStatusText, slugify } from "../../utils/managementDisplay";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const blank = { name: "", slug: "", description: "", image_url: "", status: "ACTIVE", display_order: "0" };

const toForm = (item) => ({ name: item.name, slug: item.slug ?? "", description: item.description ?? "",
  image_url: item.image_url ?? "", status: item.status, display_order: String(item.display_order) });

const buildBody = (form) => {
  const name = form.name.trim();
  const slug = form.slug.trim();
  const imageUrl = form.image_url.trim();
  if (!name || [...name].length > 100) return { error: "Tên danh mục cần 1 đến 100 ký tự." };
  if (!slugPattern.test(slug) || slug.length > 150) return { error: "Slug chỉ gồm chữ thường không dấu, số và dấu gạch nối." };
  if (imageUrl && !/^https?:\/\/\S+$/.test(imageUrl)) return { error: "URL ảnh phải bắt đầu bằng http:// hoặc https://." };
  if (!/^(0|[1-9]\d{0,8})$/.test(form.display_order.trim())) return { error: "Thứ tự là số nguyên không âm." };
  return { body: { name, slug, description: form.description.trim() || null, image_url: imageUrl || null,
    status: form.status, display_order: Number(form.display_order.trim()) } };
};

const CategoryForm = ({ category, onSaved, onCancel }) => {
  const action = useAccountAction();
  const [form, setForm] = useState(category ? toForm(category) : blank);
  const [slugTouched, setSlugTouched] = useState(Boolean(category));
  const [error, setError] = useState("");
  const disabled = action.busy || action.locked;

  const change = (field) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [field]: value,
      ...(field === "name" && !slugTouched ? { slug: slugify(value) } : {}) }));
    if (field === "slug") setSlugTouched(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    const { body, error: invalid } = buildBody(form);
    if (invalid) return setError(invalid);
    setError("");
    const outcome = await action.run((token) => (category
      ? updateCategory(category.id, body, token) : createCategory(body, token)));
    if (outcome?.ok) {
      if (!category) setForm(blank);
      setSlugTouched(false);
      onSaved(`Đã ${category ? "lưu" : "thêm"} danh mục ${outcome.result.name}.`);
    }
    return undefined;
  };

  const statuses = Object.entries(categoryStatusText).map(([value, label]) => ({ value, label }));
  return (
    <form className={category ? "manage-form inline-form" : "manage-form"} onSubmit={submit} noValidate>
      <fieldset disabled={disabled}>
        <legend>{category ? `Sửa ${category.name}` : "Thêm danh mục"}</legend>
        <TextField label="Tên danh mục" value={form.name} maxLength={100} onChange={change("name")} />
        <TextField label="Slug" value={form.slug} maxLength={150} onChange={change("slug")} />
        <SelectField label="Trạng thái" value={form.status} onChange={change("status")} options={statuses} />
        <TextField label="Thứ tự hiển thị" inputMode="numeric" value={form.display_order} onChange={change("display_order")} />
        <div className="field-wide"><TextField label="URL ảnh (không bắt buộc)" type="url" value={form.image_url} maxLength={500} onChange={change("image_url")} /></div>
        <div className="field-wide"><TextArea label="Mô tả (không bắt buộc)" rows={2} value={form.description} onChange={change("description")} /></div>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      {action.message && <p role="alert">{action.message}</p>}
      <div className="row-actions">
        <button type="submit" disabled={disabled}>{action.busy ? "Đang lưu…" : category ? "Lưu" : "Thêm danh mục"}</button>
        {action.locked && <button type="button" onClick={action.unlock}>Sửa lại</button>}
        {onCancel && <button type="button" onClick={onCancel}>Đóng</button>}
      </div>
    </form>
  );
};

const DeleteButton = ({ category, onDone }) => {
  const action = useAccountAction();
  const remove = async () => {
    if (!window.confirm(`Xóa danh mục "${category.name}"?`)) return;
    const outcome = await action.run((token) => deleteCategory(category.id, token));
    if (outcome?.ok) onDone(`Đã xóa danh mục ${category.name}.`);
  };
  const inUse = action.message && action.locked;
  return (
    <>
      <button type="button" disabled={action.busy || action.locked} onClick={remove}>Xóa</button>
      {action.message && <p role="alert">{action.message}{inUse ? ". Có thể chuyển danh mục sang Tạm ẩn." : ""}</p>}
      {action.locked && <button type="button" onClick={action.unlock}>Đã hiểu</button>}
    </>
  );
};

const ManagerCategoriesPage = () => {
  const { data, error, loading, retry } = useAccountRequest(getManagementCategories);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const done = (message) => { setNotice(message); setEditing(null); retry(); };

  return (
    <>
      <PageHeader title="Danh mục" description="Danh mục Tạm ẩn không hiện ở cửa hàng, sản phẩm thuộc danh mục đó cũng bị ẩn." />
      {notice && <p className="notice" role="status">{notice}</p>}
      {loading && <p role="status">Đang tải danh mục…</p>}
      {error && <RequestError retry={retry} />}
      {data && (
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr>
              <th scope="col" className="num">Thứ tự</th><th scope="col">Tên</th><th scope="col">Slug</th>
              <th scope="col">Trạng thái</th><th scope="col">Thao tác</th>
            </tr></thead>
            <tbody>
              {data.map((item) => (
                <Fragment key={item.id}>
                  <tr>
                    <td className="num">{item.display_order}</td>
                    <td>{item.name}</td>
                    <td>{item.slug}</td>
                    <td><span className={`status-tag ${item.status === "ACTIVE" ? "is-good" : "is-warn"}`}>{categoryStatusLabel(item.status)}</span></td>
                    <td><div className="row-actions">
                      <button type="button" aria-expanded={editing === item.id}
                        onClick={() => setEditing(editing === item.id ? null : item.id)}>Sửa</button>
                      <DeleteButton key={`${item.id}:${item.status}`} category={item} onDone={done} />
                    </div></td>
                  </tr>
                  {editing === item.id && (
                    <tr><td colSpan={5}><CategoryForm category={item} onSaved={done} onCancel={() => setEditing(null)} /></td></tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <CategoryForm onSaved={done} />
    </>
  );
};

export default ManagerCategoriesPage;
