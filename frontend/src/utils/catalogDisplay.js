const validProductId = (value) => /^[1-9]\d*$/.test(value) &&
  Number(value) <= 2147483647;

const currency = new Intl.NumberFormat("vi-VN", {
  style: "currency", currency: "VND", maximumFractionDigits: 2
});

const priceText = (amount) => currency.format(Number(amount));

export { validProductId, priceText };
