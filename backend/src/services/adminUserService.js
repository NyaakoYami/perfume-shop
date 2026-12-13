// Buổi 15: nghiệp vụ quản trị người dùng.
const bcrypt = require("bcrypt");
const model = require("../models/adminUserModel");
const withTransaction = require("../utils/withTransaction");
const { fail } = require("../utils/catalogHelpers");

const BCRYPT_ROUNDS = 12;

const isActiveAdmin = (user) => user.role === "ADMIN" && user.status === "ACTIVE";

// Quy tắc thuần (không chạm CSDL) để kiểm thử riêng.
const guardChange = ({ actor, target, changes, otherActiveAdmins }) => {
  if (!isActiveAdmin(actor)) fail(403, "Tài khoản Admin không còn hoạt động");
  if (actor.id === target.id) {
    fail(409, "Không thể tự đổi vai trò hoặc trạng thái của chính mình");
  }
  const next = { role: changes.role ?? target.role, status: changes.status ?? target.status };
  if (isActiveAdmin(target) && !isActiveAdmin(next) && otherActiveAdmins < 1) {
    fail(409, "Hệ thống phải còn ít nhất một Admin đang hoạt động");
  }
};

const list = (filters) => model.list(filters);

const detail = async (id) => {
  const user = await model.find(id);
  if (!user) fail(404, "Không tìm thấy người dùng");
  return user;
};

const createManager = async (data) => {
  const hash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);
  return detail(await model.insertManager(data, hash));
};

// changes: { role } hoặc { status }.
const change = (actorId, id, changes) => withTransaction(async (db) => {
  await model.lockAdminRole(db);
  const actor = await model.lockUser(db, actorId);
  if (!actor) fail(403, "Tài khoản Admin không còn hoạt động");
  const target = actorId === id ? actor : await model.lockUser(db, id);
  if (!target) fail(404, "Không tìm thấy người dùng");

  guardChange({ actor, target, changes,
    otherActiveAdmins: await model.countOtherActiveAdmins(db, id) });

  const unchanged = Object.entries(changes).every(([key, value]) => target[key] === value);
  if (!unchanged) await model.update(db, id, changes);
  return model.find(id, db);
});

module.exports = { guardChange, list, detail, createManager, change };
