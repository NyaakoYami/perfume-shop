const { randomBytes } = require("crypto");

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const two = (value) => String(value).padStart(2, "0");

// Mã đơn 20 ký tự: 8 ký tự đầu "YP" + 6 ký tự ngẫu nhiên, 12 ký tự cuối là
// giờ phút (HHmm) rồi ngày tháng năm (ddMMyyyy) của đơn, không có "/" và ":".
const orderCode = (date = new Date()) => {
  const bytes = randomBytes(6);
  const random = [...bytes].map((byte) => ALPHABET[byte % ALPHABET.length]).join("");
  return `YP${random}${two(date.getHours())}${two(date.getMinutes())}` +
    `${two(date.getDate())}${two(date.getMonth() + 1)}${date.getFullYear()}`;
};

module.exports = { orderCode };
