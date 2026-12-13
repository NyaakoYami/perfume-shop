const service = require("../services/uploadService");
const { fail } = require("../utils/catalogHelpers");

const create = async (req, res) => {
  if (!req.file) fail(400, "Chưa chọn ảnh (gửi multipart/form-data, trường image)");
  const data = await service.saveProductImage(req.file.buffer);
  res.status(201).json({ success: true, data });
};

module.exports = { create };
