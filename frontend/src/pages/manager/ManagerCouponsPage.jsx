// Quản lý mã giảm giá: danh sách mã và form tạo/sửa (mô tả, mức giảm, giảm tối đa,
// đơn tối thiểu, tổng lượt dùng, lượt dùng mỗi khách, thời gian hiệu lực).
import { useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { RequestError } from "../../components/products/CatalogUI";
import { TextField, TextArea, SelectField, Field } from "../../components/manager/Fields";
import useAccountRequest from "../../hooks/useAccountRequest";
import useAccountAction from "../../hooks/useAccountAction";
import { adjustCoupon, createCoupon, getManagementCoupons, updateCoupon } from "../../services/couponService";
import { priceText } from "../../utils/catalogDisplay";
import { couponInput } from "../../utils/orderTotals";
import { couponFormToBody, couponToForm, emptyCouponForm, isUnlimited,
  offerLabel } from "../../utils/couponForm";
import { dateText } from "../../utils/orderDisplay";

const Unlimited = ({ label, checked, onChange, children }) => (
  <Field label={label}>
    <span className="unlimited-row">
      {children}
      <label className="choice">
        <input type="checkbox" checked={checked} onChange={onChange} /> Không giới hạn
      </label>
    </span>
  </Field>
);

const CouponForm = ({ editing, onDone, onCancel }) => {
  const [form, setForm] = useState(editing ? couponToForm(editing) : emptyCouponForm());
  const [error, setError] = useState("");
  const action = useAccountAction();
  const set = (field) => (event) => {
    const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };
  const percent = form.discount_type === "PERCENT";

  const submit = async (event) => {
    event.preventDefault();
    const { body, error: invalid } = couponFormToBody(form, Boolean(editing));
    if (invalid) return setError(invalid);
    setError("");
    const outcome = await action.run((token) => editing
      ? updateCoupon(editing.id, body, token) : createCoupon(body, token));
    if (outcome?.ok) onDone();
    return outcome;
  };

  return (
    <form className="coupon-form" onSubmit={submit} noValidate>
      <h2>{editing ? `Sửa mã ${editing.code}` : "Tạo mã giảm giá mới"}</h2>
      <fieldset disabled={action.busy || action.locked}>
        <TextField label="Tên mã" value={form.code} maxLength={50} disabled={Boolean(editing)}
          hint={editing ? "Không đổi được tên mã." : "Tự viết hoa, ví dụ NOEL10."}
          onChange={(event) => setForm((c) => ({ ...c, code: couponInput(event.target.value) }))} />
        <TextArea label="Mô tả" rows={2} maxLength={1000} value={form.description}
          onChange={set("description")} />
        <SelectField label="Kiểu giảm" value={form.discount_type} onChange={set("discount_type")}
          options={[{ value: "PERCENT", label: "Giảm theo phần trăm (%)" },
            { value: "FIXED", label: "Giảm số tiền cố định (₫)" }]} />
        <TextField label={percent ? "Giảm bao nhiêu % (tiền hàng, trước VAT)" : "Giảm bao nhiêu ₫"}
          inputMode="decimal" value={form.discount_value} onChange={set("discount_value")} />
        {percent && (
          <TextField label="Giảm tối đa (₫)" inputMode="numeric" value={form.max_discount}
            hint="Để trống nếu không giới hạn mức giảm." onChange={set("max_discount")} />
        )}
        <TextField label="Đơn tối thiểu (₫)" inputMode="numeric" value={form.min_order_amount}
          hint="Tính trên tiền hàng. Để trống hoặc 0 nếu không yêu cầu."
          onChange={set("min_order_amount")} />
        <Unlimited label="Tổng lượt sử dụng (mọi khách)" checked={form.usage_limit_unlimited}
          onChange={set("usage_limit_unlimited")}>
          <input inputMode="numeric" value={form.usage_limit} aria-label="Tổng lượt sử dụng"
            disabled={form.usage_limit_unlimited} onChange={set("usage_limit")} />
        </Unlimited>
        <Unlimited label="Lượt sử dụng mỗi khách" checked={form.usage_per_user_unlimited}
          onChange={set("usage_per_user_unlimited")}>
          <input inputMode="numeric" value={form.usage_per_user} aria-label="Lượt sử dụng mỗi khách"
            disabled={form.usage_per_user_unlimited} onChange={set("usage_per_user")} />
        </Unlimited>
        <TextField label="Bắt đầu" type="datetime-local" value={form.start_date} onChange={set("start_date")} />
        <TextField label="Kết thúc" type="datetime-local" value={form.end_date} onChange={set("end_date")} />
        <SelectField label="Trạng thái" value={form.status} onChange={set("status")}
          options={[{ value: "ACTIVE", label: "Đang bật" }, { value: "INACTIVE", label: "Tạm ngưng" }]} />
      </fieldset>
      {error && <p role="alert">{error}</p>}
      {action.message && <p role="alert">{action.message}</p>}
      <div className="row-actions">
        <button type="submit" disabled={action.busy || action.locked}>
          {action.busy ? "Đang lưu…" : editing ? "Lưu thay đổi" : "Tạo mã"}</button>
        {editing && <button type="button" className="link-button" onClick={onCancel}>Hủy sửa</button>}
        {action.locked && <button type="button" onClick={onDone}>Tải lại danh sách</button>}
      </div>
    </form>
  );
};

const statusText = (coupon) => {
  if (coupon.status !== "ACTIVE") return "Tạm ngưng";
  return Number(coupon.in_window) ? "Đang chạy" : "Ngoài thời gian";
};

// Một dòng trong bảng quản lý: chỉnh nhanh số lượng còn lại và trạng thái.
const CouponRow = ({ coupon, onEdit, onChanged }) => {
  const action = useAccountAction();
  const limited = coupon.usage_limit !== null;
  const initial = coupon.initial_usage_limit ?? coupon.usage_limit;
  const max = limited ? Math.max(initial - coupon.used_count, 0) : 0;
  const [remaining, setRemaining] = useState(limited ? String(coupon.remaining) : "");
  const [error, setError] = useState("");
  const disabled = action.busy || action.locked;

  const run = async (body) => {
    const outcome = await action.run((token) => adjustCoupon(coupon.id, body, token));
    if (outcome?.ok) onChanged();
  };

  const saveRemaining = (event) => {
    event.preventDefault();
    const text = remaining.trim();
    if (!/^\d+$/.test(text)) return setError("Nhập số nguyên từ 0 trở lên.");
    if (Number(text) > max) return setError(`Tối đa ${max} (tổng ban đầu ${initial} trừ đã dùng ${coupon.used_count}).`);
    setError("");
    return run({ remaining: Number(text) });
  };

  const toggleTo = coupon.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

  return (
    <tr>
      <td><strong>{coupon.code}</strong>
        {coupon.description && <><br /><small>{coupon.description}</small></>}</td>
      <td>{offerLabel(coupon)}</td>
      <td className="num">{Number(coupon.min_order_amount) > 0 ? priceText(coupon.min_order_amount) : "Không"}</td>
      <td className="num">{coupon.used_count}
        {limited ? ` / ${initial}` : " / không giới hạn"}
        <br /><small>{isUnlimited(coupon.usage_per_user) ? "Mỗi khách: không giới hạn"
          : `Mỗi khách: ${coupon.usage_per_user}`}</small></td>
      <td>
        {limited ? (
          <form className="coupon-stock" onSubmit={saveRemaining}>
            <input inputMode="numeric" value={remaining} disabled={disabled}
              aria-label={`Số lượng còn lại của ${coupon.code}`}
              onChange={(event) => setRemaining(event.target.value)} />
            <button type="submit" disabled={disabled}>Lưu</button>
            <small>Tối đa {max}</small>
          </form>
        ) : <small>Không giới hạn</small>}
        {error && <p role="alert">{error}</p>}
        {action.message && <p role="alert">{action.message}</p>}
      </td>
      <td>{dateText(coupon.start_date)} đến {dateText(coupon.end_date)}</td>
      <td>{statusText(coupon)}
        <br /><button type="button" disabled={disabled} onClick={() => run({ status: toggleTo })}>
          {coupon.status === "ACTIVE" ? "Tạm ngưng" : "Bật lại"}</button></td>
      <td><button type="button" onClick={() => onEdit(coupon)}>Sửa</button>
        {action.locked && <button type="button" onClick={onChanged}>Tải lại</button>}</td>
    </tr>
  );
};

const ManagerCouponsPage = () => {
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const { data, error, loading, retry } = useAccountRequest(getManagementCoupons, undefined, page);

  const done = () => { setEditing(null); setFormKey((key) => key + 1); retry(); };
  const edit = (coupon) => { setEditing(coupon); setFormKey((key) => key + 1); };

  return (
    <>
      <PageHeader title="Mã giảm giá"
        description="Mã giảm trên tiền hàng trước VAT 8%. Khách nhập mã khi đặt hàng, Manager có thể áp hoặc gỡ mã khi sửa đơn." />
      {loading && <p role="status">Đang tải mã giảm giá…</p>}
      {error && <RequestError retry={retry} />}
      <h2>Quản lý mã giảm giá</h2>
      {data && data.items.length === 0 && <p>Chưa có mã giảm giá. Hãy tạo mã ở form bên dưới.</p>}
      {data && data.items.length > 0 && (
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr>
              <th scope="col">Mã</th><th scope="col">Ưu đãi</th>
              <th scope="col" className="num">Đơn tối thiểu</th>
              <th scope="col" className="num">Đã dùng / tổng</th>
              <th scope="col">Còn lại</th>
              <th scope="col">Hiệu lực</th><th scope="col">Trạng thái</th>
              <th scope="col"><span className="visually-hidden">Thao tác</span></th>
            </tr></thead>
            <tbody>
              {data.items.map((coupon) => (
                <CouponRow key={`${coupon.id}:${coupon.usage_limit}:${coupon.status}`} coupon={coupon}
                  onEdit={edit} onChanged={retry} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && (page > 1 || data.pagination.has_next) && (
        <nav className="catalog-actions" aria-label="Phân trang">
          <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>Trang trước</button>
          <span>Trang {page}</span>
          <button type="button" disabled={!data.pagination.has_next} onClick={() => setPage(page + 1)}>Trang sau</button>
        </nav>
      )}
      <CouponForm key={formKey} editing={editing} onDone={done} onCancel={() => setEditing(null)} />
    </>
  );
};

export default ManagerCouponsPage;
