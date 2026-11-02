const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const onlyKeys = (value, keys) =>
  isObject(value) && Object.keys(value).every((key) => keys.includes(key));

const validName = (value) =>
  typeof value === "string" &&
  value.trim().length > 0 &&
  value.trim().length <= 100;

const validEmail = (value) =>
  typeof value === "string" &&
  value.trim().length <= 255 &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

const validPhone = (value) =>
  typeof value === "string" && /^\+?[0-9]{10,15}$/.test(value.trim());

const validPassword = (value) =>
  typeof value === "string" &&
  value.length >= 8 &&
  Buffer.byteLength(value, "utf8") <= 72;

const validRegister = (body) =>
  onlyKeys(body, ["full_name", "email", "phone", "password"]) &&
  validName(body.full_name) &&
  validEmail(body.email) &&
  validPhone(body.phone) &&
  validPassword(body.password);

const validLogin = (body) =>
  onlyKeys(body, ["email", "password"]) &&
  validEmail(body.email) &&
  validPassword(body.password);

const validProfile = (body) =>
  onlyKeys(body, ["full_name", "phone"]) &&
  validName(body.full_name) &&
  (body.phone === null || validPhone(body.phone));

module.exports = { validRegister, validLogin, validProfile };
