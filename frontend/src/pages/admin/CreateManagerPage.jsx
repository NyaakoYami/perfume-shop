// Buổi 15: Admin tạo tài khoản Manager (POST /admin/managers). Vai trò do máy chủ gán.
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import { TextField } from "../../components/manager/Fields";
import useAccountAction from "../../hooks/useAccountAction";
import { createManager } from "../../services/adminUserService";
import { validEmail, validPassword, validateProfile } from "../../utils/accountValidation";

const blank = { full_name: "", email: "", phone: "", password: "", confirm: "" };

const validate = (form) => {
  const profile = validateProfile(form, true);
  if (profile) return profile;
  if (!validEmail(form.email)) return "Email không hợp lệ.";
  if (!validPassword(form.password)) return "Mật khẩu tối thiểu 8 ký tự.";
  if (form.password !== form.confirm) return "Mật khẩu nhập lại không khớp.";
  return "";
};

const CreateManagerPage = () => {
  const navigate = useNavigate();
  const action = useAccountAction();
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");
  const disabled = action.busy || action.locked;
  const change = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    const data = { full_name: form.full_name.trim(), email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(), password: form.password, confirm: form.confirm };
    const invalid = validate(data);
    if (invalid) return setError(invalid);
    setError("");
    const { confirm: _confirm, ...body } = data;
    const outcome = await action.run((token) => createManager(body, token));
    if (outcome?.ok) navigate(`/admin/users/${outcome.result.id}`);
    return undefined;
  };

  return (
    <>
      <PageHeader title="Tạo tài khoản Manager"
        description="Manager quản lý sản phẩm, danh mục, đơn hàng và đánh giá. Gửi mật khẩu cho họ qua kênh riêng." />
      <form className="manage-form" onSubmit={submit} noValidate>
        <fieldset disabled={disabled}>
          <legend>Thông tin tài khoản</legend>
          <TextField label="Họ tên" value={form.full_name} maxLength={100} autoComplete="off" onChange={change("full_name")} />
          <TextField label="Email" type="email" value={form.email} maxLength={255} autoComplete="off" onChange={change("email")} />
          <TextField label="Điện thoại" inputMode="tel" value={form.phone} autoComplete="off" onChange={change("phone")} />
          <span />
          <TextField label="Mật khẩu" type="password" value={form.password} autoComplete="new-password"
            hint="Tối thiểu 8 ký tự." onChange={change("password")} />
          <TextField label="Nhập lại mật khẩu" type="password" value={form.confirm} autoComplete="new-password" onChange={change("confirm")} />
        </fieldset>
        {error && <p role="alert">{error}</p>}
        {action.message && <p role="alert">{action.message}</p>}
        <div className="row-actions">
          <button className="button" type="submit" disabled={disabled}>{action.busy ? "Đang tạo…" : "Tạo Manager"}</button>
          {action.locked && <button type="button" onClick={action.unlock}>Sửa lại</button>}
          <Link to="/admin/users">Về danh sách người dùng</Link>
        </div>
      </form>
    </>
  );
};

export default CreateManagerPage;
