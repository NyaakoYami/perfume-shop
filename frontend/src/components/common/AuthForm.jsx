import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { register, authError } from "../../services/authService";
import { validEmail, validPassword, validateProfile } from "../../utils/accountValidation";
import PageHeader from "./PageHeader";

const AuthForm = ({ creating = false }) => {
  const { signIn } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();
  const request = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const title = creating ? "Đăng ký" : "Đăng nhập";

  useEffect(() => () => request.current?.abort(), []);

  const submit = async (event) => {
    event.preventDefault();
    if (request.current) return;

    const fields = new FormData(event.currentTarget);
    const email = fields.get("email").trim().toLowerCase();
    const password = fields.get("password");
    const profile = {
      full_name: String(fields.get("full_name") ?? "").trim(),
      phone: String(fields.get("phone") ?? "").trim()
    };

    const invalidProfile = creating ? validateProfile(profile, true) : "";
    if (invalidProfile) return setError(invalidProfile);
    if (!validEmail(email)) return setError("Email không đúng định dạng.");
    if (!validPassword(password)) {
      return setError("Mật khẩu cần ít nhất 8 ký tự và tối đa 72 byte UTF-8.");
    }
    if (creating && password !== fields.get("confirmPassword")) {
      return setError("Mật khẩu xác nhận chưa khớp.");
    }

    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError("");
    try {
      if (creating) {
        await register({ ...profile, email, password }, controller.signal);
        if (controller.signal.aborted) return;
        navigate("/login", { replace: true, state: {
          email, registered: true, returnTo: state?.returnTo
        } });
      } else {
        await signIn({ email, password }, controller.signal);
      }
    } catch (failure) {
      if (!controller.signal.aborted) setError(authError(failure));
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title={title} />
      {!creating && state?.registered && (
        <p role="status">Tạo tài khoản thành công. Bạn có thể đăng nhập.</p>
      )}
      <form className="account-form empty-state" onSubmit={submit}>
        {creating && (
          <>
            <label>Họ tên<input name="full_name" autoComplete="name"
              maxLength={100} required /></label>
            <label>Điện thoại<input name="phone" type="tel"
              autoComplete="tel" required /></label>
          </>
        )}
        <label>Email<input name="email" type="email" autoComplete="email"
          defaultValue={state?.email ?? ""} maxLength={255} required /></label>
        <label>Mật khẩu<input name="password" type="password"
          autoComplete={creating ? "new-password" : "current-password"}
          minLength={8} required /></label>
        {creating && (
          <label>Nhập lại mật khẩu<input name="confirmPassword"
            type="password" autoComplete="new-password" required /></label>
        )}
        {error && <p role="alert">{error}</p>}
        <button className="button" disabled={busy} type="submit">
          {busy ? "Đang gửi…" : title}
        </button>
        <Link to={creating ? "/login" : "/register"}
          state={{ returnTo: state?.returnTo }}>
          {creating ? "Đã có tài khoản" : "Tạo tài khoản"}
        </Link>
      </form>
    </>
  );
};

export default AuthForm;
