// Buổi 13: bộ ảnh sản phẩm. Ảnh đầu tiên là ảnh chính. Tải từ thiết bị (POST
// /management/uploads, máy chủ lưu WebP) hoặc dán URL; đổi thứ tự, bỏ ảnh.
import { useState } from "react";
import { useAuth, TOKEN_KEY } from "../../contexts/AuthContext";
import { authError } from "../../services/authService";
import { uploadProductImage } from "../../services/managerCatalogService";
import { Field } from "./Fields";

const MAX_IMAGES = 10;
const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

const validUrl = (text) => {
  try {
    return ["http:", "https:"].includes(new URL(text).protocol) && text.length <= 500;
  } catch {
    return false;
  }
};

const move = (list, from, to) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

// onChange nhận mảng mới hoặc hàm (mảng hiện tại) => mảng mới.
const ImageUpload = ({ images, onChange, disabled, onUploading }) => {
  const { signOut } = useAuth();
  const [url, setUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const full = images.length >= MAX_IMAGES;

  // Dạng hàm: ảnh tải xong sau khi người dùng đã bỏ/đổi thứ tự ảnh khác vẫn không ghi đè.
  const add = (value) => {
    if (images.includes(value)) return setMessage("Ảnh này đã có trong danh sách.");
    onChange((current) => (current.includes(value) || current.length >= MAX_IMAGES
      ? current : [...current, value]));
    return setMessage("");
  };

  const pick = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) return setMessage("Chỉ nhận ảnh JPEG, PNG, WebP hoặc GIF.");
    if (file.size > MAX_BYTES) return setMessage("Ảnh tối đa 5 MB.");

    setUploading(true);
    onUploading?.(true);
    setMessage("");
    try {
      const result = await uploadProductImage(file, sessionStorage.getItem(TOKEN_KEY));
      add(result.url);
    } catch (error) {
      if (error.response?.status === 401) signOut();
      // Tải ảnh không đổi dữ liệu sản phẩm nên cho phép chọn lại ngay.
      else setMessage(`${authError(error)} Chọn lại ảnh để thử lần nữa.`);
    } finally {
      setUploading(false);
      onUploading?.(false);
    }
    return undefined;
  };

  const addUrl = () => {
    const text = url.trim();
    if (!validUrl(text)) return setMessage("URL ảnh phải bắt đầu bằng http:// hoặc https://, tối đa 500 ký tự.");
    setUrl("");
    return add(text);
  };

  const busy = disabled || uploading;
  return (
    <>
      {images.length === 0 && <p className="field-wide">Chưa có ảnh. Sản phẩm sẽ hiện "Chưa có ảnh".</p>}
      <ol className="image-list">
        {images.map((src, index) => (
          <li key={src}>
            <img className="thumb" src={src} alt={`Ảnh ${index + 1}`} loading="lazy" />
            <p>{src}</p>
            <div className="row-actions">
              <button type="button" disabled={busy || index === 0}
                onClick={() => onChange(move(images, index, index - 1))}
                aria-label={`Đưa ảnh ${index + 1} lên trước`}>Lên</button>
              <button type="button" disabled={busy || index === images.length - 1}
                onClick={() => onChange(move(images, index, index + 1))}
                aria-label={`Đưa ảnh ${index + 1} xuống sau`}>Xuống</button>
              <button type="button" disabled={busy}
                onClick={() => onChange(images.filter((item) => item !== src))}
                aria-label={`Bỏ ảnh ${index + 1}`}>Bỏ</button>
            </div>
          </li>
        ))}
      </ol>
      <div className="image-add">
        <Field label="Tải ảnh từ máy (tối đa 5 MB)" hint="Máy chủ chuyển sang WebP, cạnh dài tối đa 1600px.">
          <span className="file-pick">
            <input type="file" accept={ACCEPTED.join(",")} disabled={busy || full} onChange={pick} />
          </span>
        </Field>
        {uploading && <p role="status">Đang tải ảnh lên…</p>}
      </div>
      <div className="image-add">
        <Field label="Hoặc dán URL ảnh">
          <input type="url" value={url} maxLength={500} disabled={busy || full}
            onChange={(event) => setUrl(event.target.value)} />
        </Field>
        <button type="button" disabled={busy || full || !url.trim()} onClick={addUrl}>Thêm URL</button>
      </div>
      {full && <p className="field-wide">Đã đủ {MAX_IMAGES} ảnh.</p>}
      {message && <p className="field-wide" role="alert">{message}</p>}
    </>
  );
};

export default ImageUpload;
