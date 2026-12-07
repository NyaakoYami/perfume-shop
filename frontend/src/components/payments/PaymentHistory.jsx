import { priceText } from "../../utils/catalogDisplay";
import { paymentLabel, dateText } from "../../utils/orderDisplay";

const PaymentHistory = ({ attempts }) => (
  <section aria-labelledby="payment-history">
    <h2 id="payment-history">Lịch sử thanh toán</h2>
    {attempts.length === 0 ? <p>Chưa có giao dịch.</p> : (
      <ul className="order-lines">
        {attempts.map((attempt) => (
          <li key={attempt.id}>
            {attempt.transaction_code} – {priceText(attempt.amount)} –{" "}
            {paymentLabel(attempt.status)}
            {attempt.paid_at ? ` (${dateText(attempt.paid_at)})` : ""}
          </li>
        ))}
      </ul>
    )}
  </section>
);

export default PaymentHistory;
