const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const send = (status, message) =>
    res.status(status).json({ success: false, message });

  if (error.type === "entity.parse.failed") {
    return send(400, "JSON không hợp lệ");
  }
  if (error.code === "ER_DUP_ENTRY") {
    return send(
      409,
      "Giá trị duy nhất đã tồn tại: kiểm tra email, phone, SKU, slug"
    );
  }
  if (
    error.code === "ER_ROW_IS_REFERENCED_2" ||
    error.code === "ER_ROW_IS_REFERENCED"
  ) {
    return send(409, "Dữ liệu đang được tham chiếu, không thể xóa");
  }
  if (
    error.code === "ER_NO_REFERENCED_ROW_2" ||
    error.code === "ER_NO_REFERENCED_ROW"
  ) {
    return send(400, "Dữ liệu tham chiếu không tồn tại");
  }
  if (
    Number.isInteger(error.statusCode) &&
    error.statusCode >= 400 &&
    error.statusCode < 500
  ) {
    return send(error.statusCode, error.message);
  }

  console.error(error);
  return send(500, "Lỗi hệ thống");
};

module.exports = errorHandler;
