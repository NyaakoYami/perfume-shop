// Buổi 13: nhận đúng một tệp ảnh ở trường "image", tối đa 5 MB, giữ trong bộ nhớ
// để sharp kiểm tra nội dung thật trước khi ghi xuống đĩa.
const multer = require("multer");

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1, fields: 0 },
  fileFilter: (req, file, done) => {
    if (!ACCEPTED.includes(file.mimetype)) {
      return done(Object.assign(new Error("Chỉ nhận ảnh JPEG, PNG, WebP hoặc GIF"),
        { statusCode: 400 }));
    }
    return done(null, true);
  }
}).single("image");

const messages = {
  LIMIT_FILE_SIZE: "Ảnh tối đa 5 MB",
  LIMIT_FILE_COUNT: "Chỉ gửi một ảnh mỗi lần",
  LIMIT_FIELD_COUNT: "Chỉ gửi trường image",
  LIMIT_UNEXPECTED_FILE: "Ảnh phải gửi ở trường image"
};

const uploadImage = (req, res, next) => {
  upload(req, res, (error) => {
    if (!error) return next();
    if (error.statusCode) return next(error);
    // MulterError và lỗi đọc multipart hỏng (busboy) đều là lỗi dữ liệu gửi lên.
    return res.status(400).json({ success: false,
      message: messages[error.code] || "Dữ liệu tải lên không hợp lệ" });
  });
};

module.exports = uploadImage;
