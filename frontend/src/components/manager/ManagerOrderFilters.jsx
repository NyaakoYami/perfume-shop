// Buổi 14: lọc đơn theo q, status, payment, from, to. Máy chủ lọc trước khi phân trang.
import { useState } from "react";
import { orderLabel, paymentLabel } from "../../utils/orderDisplay";
import { orderStatuses, paymentStatuses, readOrderFilters, submitFilters } from "../../utils/managementQuery";

const ManagerOrderFilters = ({ query, apply, clear }) => {
  const [message, setMessage] = useState("");
  const value = (key) => query?.get(key) ?? "";

  return (
    <form className="shopping-filters" aria-label="Lọc đơn hàng"
      onSubmit={(event) => submitFilters(event, readOrderFilters, apply, setMessage)}>
      <label>Mã đơn, người nhận, điện thoại, email
        <input name="q" maxLength={100} defaultValue={value("q")} />
      </label>
      <label>Trạng thái đơn
        <select name="status" defaultValue={value("status")}>
          <option value="">Tất cả</option>
          {orderStatuses.map((status) => <option key={status} value={status}>{orderLabel(status)}</option>)}
        </select>
      </label>
      <label>Thanh toán
        <select name="payment" defaultValue={value("payment")}>
          <option value="">Tất cả</option>
          {paymentStatuses.map((status) => <option key={status} value={status}>{paymentLabel(status)}</option>)}
        </select>
      </label>
      <label>Từ ngày
        <input type="date" name="from" defaultValue={value("from")} />
      </label>
      <label>Đến hết ngày
        <input type="date" name="to" defaultValue={value("to")} />
      </label>
      <div className="catalog-actions">
        <button type="submit">Lọc</button>
        <button type="button" onClick={clear}>Xóa bộ lọc</button>
      </div>
      {message && <p role="alert">{message}</p>}
    </form>
  );
};

export default ManagerOrderFilters;
