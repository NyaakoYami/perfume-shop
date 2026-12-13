// Buổi 13: lưu ảnh sản phẩm tải lên từ thiết bị dưới dạng WebP.
const fs = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");
const sharp = require("sharp");
const { fail } = require("../utils/catalogHelpers");

const MAX_SIDE = 1600;
const WEBP_QUALITY = 82;
// Chặn ảnh "bom giải nén": ảnh nhỏ về dung lượng nhưng rất nhiều điểm ảnh.
const MAX_INPUT_PIXELS = 40_000_000;

const uploadRoot = () => process.env.UPLOAD_DIR ||
  path.join(__dirname, "..", "..", "uploads");

const publicUrl = (fileName) => {
  const base = (process.env.UPLOAD_PUBLIC_BASE_URL || "").replace(/\/+$/, "");
  if (!base) throw new Error("UPLOAD_PUBLIC_BASE_URL chưa được cấu hình");
  return `${base}/uploads/products/${fileName}`;
};

const toWebp = async (buffer) => {
  try {
    return await sharp(buffer, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside",
        withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY })
      .toBuffer();
  } catch {
    return fail(400, "Tệp không phải ảnh hợp lệ (JPEG, PNG, WebP hoặc GIF)");
  }
};

const saveProductImage = async (buffer) => {
  const fileName = `${randomUUID()}.webp`;
  const url = publicUrl(fileName); // thiếu cấu hình thì dừng trước khi ghi tệp
  const webp = await toWebp(buffer);
  const dir = path.join(uploadRoot(), "products");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, fileName), webp, { flag: "wx" });
  return { url };
};

module.exports = { saveProductImage, uploadRoot };
