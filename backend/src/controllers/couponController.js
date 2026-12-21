const service = require("../services/couponService");
const v = require("../utils/couponValidation");
const { parseId } = require("../utils/catalogHelpers");

const available = async (req, res) => {
  res.json({ success: true, data: await service.available(req.user.id) });
};

const preview = async (req, res) => {
  const data = await service.preview(req.user.id, v.previewBody(req.body));
  res.json({ success: true, data });
};

const list = async (req, res) => {
  const { page, limit } = v.page(req.query);
  res.json({ success: true, data: await service.list(page, limit) });
};

const create = async (req, res) => {
  const data = await service.create(v.couponBody(req.body, true));
  res.status(201).json({ success: true, data });
};

const edit = async (req, res) => {
  const data = await service.edit(parseId(req.params.id), v.couponBody(req.body));
  res.json({ success: true, data });
};

const adjust = async (req, res) => {
  const data = await service.adjust(parseId(req.params.id), v.adjustBody(req.body));
  res.json({ success: true, data });
};

module.exports = { available, preview, list, create, edit, adjust };
