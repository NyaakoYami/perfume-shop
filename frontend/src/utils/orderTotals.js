// Tính tiền hiển thị ở trang đặt hàng bằng BigInt (đơn vị xu), khớp công thức backend:
// VAT 8% tính trên (tiền hàng - giảm giá), chưa gồm phí vận chuyển, làm tròn xuống xu.
const VAT_PERCENT = 8;

const toCents = (value) => {
  const [whole, fraction = ""] = String(value ?? "0").split(".");
  return BigInt(whole || "0") * 100n + BigInt(fraction.padEnd(2, "0").slice(0, 2));
};

const fromCents = (cents) => `${cents / 100n}.${String(cents % 100n).padStart(2, "0")}`;

const orderTotals = ({ subtotal, discount = "0", shipping = "0" }) => {
  const taxable = toCents(subtotal) - toCents(discount);
  const vat = (taxable * BigInt(VAT_PERCENT) * 100n) / 10000n;
  return {
    taxable: fromCents(taxable), vat: fromCents(vat),
    total: fromCents(taxable + vat + toCents(shipping))
  };
};

// Mã giảm giá luôn viết hoa, bỏ khoảng trắng, chỉ giữ ký tự hợp lệ.
const couponInput = (value) => value.toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 50);

export { VAT_PERCENT, toCents, fromCents, orderTotals, couponInput };
