// Dựng body POST /orders từ form; trả { error } nếu dữ liệu chưa hợp lệ.
const buildCheckoutBody = (form, cartItemIds, couponCode = "") => {
  const name = form.recipient_name.trim();
  const phone = form.recipient_phone.trim();
  const address = form.shipping_address.trim();
  if (!name || [...name].length > 100) return { error: "Nhập tên người nhận (tối đa 100 ký tự)." };
  if (!/^0\d{9}$/.test(phone)) return { error: "Số điện thoại gồm 10 số, bắt đầu bằng 0." };
  if (!address || [...address].length > 2000) return { error: "Nhập địa chỉ giao hàng (tối đa 2000 ký tự)." };
  if (!/^[1-9]\d*$/.test(String(form.shipping_method_id))) return { error: "Chọn phương thức vận chuyển." };
  if (!["COD", "SIMULATED"].includes(form.payment_method)) return { error: "Chọn phương thức thanh toán." };
  const note = form.note.trim();
  if ([...note].length > 1000) return { error: "Ghi chú tối đa 1000 ký tự." };

  const body = {
    cart_item_ids: cartItemIds,
    recipient_name: name,
    recipient_phone: phone,
    shipping_address: address,
    shipping_method_id: Number(form.shipping_method_id),
    payment_method: form.payment_method
  };
  if (note) body.note = note;
  if (couponCode) body.coupon_code = couponCode;
  return { body };
};

export { buildCheckoutBody };
