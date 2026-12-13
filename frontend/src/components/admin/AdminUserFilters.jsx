// Buổi 15: lọc người dùng theo q (họ tên, email, điện thoại), vai trò, trạng thái.
import { useState } from "react";
import { roleText, userStatusText } from "../../utils/managementDisplay";
import { readUserFilters, submitFilters } from "../../utils/managementQuery";

const AdminUserFilters = ({ query, apply, clear }) => {
  const [message, setMessage] = useState("");
  const value = (key) => query?.get(key) ?? "";
  return (
    <form className="shopping-filters is-compact" aria-label="Lọc người dùng"
      onSubmit={(event) => submitFilters(event, readUserFilters, apply, setMessage)}>
      <label>Họ tên, email hoặc điện thoại
        <input name="q" maxLength={100} defaultValue={value("q")} />
      </label>
      <label>Vai trò
        <select name="role" defaultValue={value("role")}>
          <option value="">Tất cả</option>
          {Object.entries(roleText).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <label>Trạng thái
        <select name="status" defaultValue={value("status")}>
          <option value="">Tất cả</option>
          {Object.entries(userStatusText).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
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

export default AdminUserFilters;
