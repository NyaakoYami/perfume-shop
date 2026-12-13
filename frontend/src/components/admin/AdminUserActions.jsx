// Buổi 15: đổi vai trò và trạng thái một tài khoản. Máy chủ chặn tự đổi chính mình
// và luôn giữ ít nhất một Admin ACTIVE; trang chỉ ẩn bớt thao tác chắc chắn bị từ chối.
import { useState } from "react";
import useAccountAction from "../../hooks/useAccountAction";
import { changeUserRole, changeUserStatus } from "../../services/adminUserService";
import { roleText, userStatusText } from "../../utils/managementDisplay";

const ChangeSelect = ({ label, current, options, submitLabel, onSubmit, confirmText, disabled }) => {
  const [value, setValue] = useState(current);
  const submit = (event) => {
    event.preventDefault();
    if (value === current) return;
    const question = confirmText ? confirmText(value) : "";
    if (question && !window.confirm(question)) return;
    onSubmit(value);
  };
  return (
    <form className="row-actions" onSubmit={submit}>
      <label>{label}
        <select value={value} disabled={disabled} onChange={(event) => setValue(event.target.value)}>
          {Object.entries(options).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
        </select>
      </label>
      <button type="submit" disabled={disabled || value === current}>{submitLabel}</button>
    </form>
  );
};

const AdminUserActions = ({ user, isSelf, onDone }) => {
  const action = useAccountAction();
  const disabled = isSelf || action.busy || action.locked;
  const run = async (operation) => {
    const outcome = await action.run(operation);
    if (outcome?.ok) onDone();
  };

  return (
    <section className="action-panel" aria-labelledby="user-actions">
      <h2 id="user-actions">Phân quyền</h2>
      {isSelf && <p>Đây là tài khoản của bạn. Nhờ một Admin khác nếu cần đổi quyền hoặc trạng thái.</p>}
      <ChangeSelect label="Vai trò" current={user.role} options={roleText} submitLabel="Đổi vai trò"
        disabled={disabled} onSubmit={(role) => run((token) => changeUserRole(user.id, role, token))}
        confirmText={(role) => `Đổi vai trò của ${user.full_name} thành ${roleText[role]}?`} />
      <ChangeSelect label="Trạng thái" current={user.status} options={userStatusText} submitLabel="Đổi trạng thái"
        disabled={disabled} onSubmit={(status) => run((token) => changeUserStatus(user.id, status, token))}
        confirmText={(status) => status === "ACTIVE" ? ""
          : `Chuyển ${user.full_name} sang ${userStatusText[status]}? Phiên đăng nhập hiện tại của họ sẽ bị từ chối ngay.`} />
      <p>Tài khoản bị khóa vẫn giữ token cũ nhưng mọi yêu cầu sẽ bị từ chối cho đến khi mở khóa.</p>
      {action.message && <p role="alert">{action.message}</p>}
      {action.locked && <button type="button" onClick={() => { action.unlock(); onDone(); }}>Tải lại tài khoản</button>}
    </section>
  );
};

export default AdminUserActions;
