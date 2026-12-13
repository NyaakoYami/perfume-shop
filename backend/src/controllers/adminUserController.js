const service = require("../services/adminUserService");
const v = require("../utils/adminUserValidation");
const { parseId } = require("../utils/catalogHelpers");

const list = async (req, res) => {
  res.json({ success: true, data: await service.list(v.userFilters(req.query)) });
};

const detail = async (req, res) => {
  res.json({ success: true, data: await service.detail(parseId(req.params.id)) });
};

const createManager = async (req, res) => {
  const data = await service.createManager(v.managerBody(req.body));
  res.status(201).json({ success: true, data });
};

const changeRole = async (req, res) => {
  const data = await service.change(req.user.id, parseId(req.params.id),
    v.roleBody(req.body));
  res.json({ success: true, data });
};

const changeStatus = async (req, res) => {
  const data = await service.change(req.user.id, parseId(req.params.id),
    v.statusBody(req.body));
  res.json({ success: true, data });
};

module.exports = { list, detail, createManager, changeRole, changeStatus };
