// Buổi 15: kiểm tra đầu vào cho API quản trị người dùng.
const { fail } = require("./catalogHelpers");
const { page, object, choice, optional } = require("./workflowValidation");
const { validRegister } = require("./authValidation");

const ROLES = ["CUSTOMER", "MANAGER", "ADMIN"];
const STATUSES = ["ACTIVE", "LOCKED", "DISABLED"];

const userFilters = (query) => {
  const paging = page(query, ["q", "role", "status"]);
  const q = optional(query.q);
  if (q !== null && [...q].length > 100) fail(400, "Từ khóa tối đa 100 ký tự");
  const role = optional(query.role);
  if (role !== null) choice(role, ROLES);
  const status = optional(query.status);
  if (status !== null) choice(status, STATUSES);
  return { ...paging, q, role, status };
};

// Cùng quy tắc với đăng ký Customer (Buổi 03); vai trò do máy chủ gán là MANAGER.
const managerBody = (body) => {
  if (!validRegister(body)) {
    fail(400, "Kiểm tra họ tên, email, điện thoại và mật khẩu (tối thiểu 8 ký tự)");
  }
  return { full_name: body.full_name.trim(), email: body.email.trim().toLowerCase(),
    phone: body.phone.trim(), password: body.password };
};

const roleBody = (body) => {
  object(body, ["role"]);
  return { role: choice(body.role, ROLES) };
};

const statusBody = (body) => {
  object(body, ["status"]);
  return { status: choice(body.status, STATUSES) };
};

module.exports = { userFilters, managerBody, roleBody, statusBody };
