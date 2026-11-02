const categories = require("../models/categoryModel");
const { categoryBody } = require("../utils/catalogValidation");
const { fail, parseId } = require("../utils/catalogHelpers");

const listPublic = async (req, res) => {
  res.json({ success: true, data: await categories.list() });
};

const listManagement = async (req, res) => {
  res.json({ success: true, data: await categories.list(true) });
};

const detail = async (req, res) => {
  const item = await categories.find(parseId(req.params.id));
  if (!item || item.status !== "ACTIVE") {
    fail(404, "Không tìm thấy danh mục");
  }
  res.json({ success: true, data: item });
};

const create = async (req, res) => {
  const id = await categories.insert(categoryBody(req.body));
  const item = await categories.find(id);
  res.status(201).json({ success: true, data: item });
};

const update = async (req, res) => {
  const id = parseId(req.params.id);
  const data = categoryBody(req.body);
  if (!(await categories.find(id))) {
    fail(404, "Không tìm thấy danh mục");
  }
  await categories.update(id, data);
  const item = await categories.find(id);
  if (!item) {
    fail(404, "Không tìm thấy danh mục");
  }
  res.json({ success: true, data: item });
};

const remove = async (req, res) => {
  if (!(await categories.remove(parseId(req.params.id)))) {
    fail(404, "Không tìm thấy danh mục");
  }
  res.json({ success: true, message: "Đã xóa danh mục" });
};

module.exports = { listPublic, listManagement, detail, create, update, remove };
