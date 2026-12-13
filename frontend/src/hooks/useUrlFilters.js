import { useSearchParams } from "react-router-dom";

// Bộ lọc của bảng quản lý nằm trên URL để tải lại trang hay gửi link vẫn giữ nguyên.
// reader: hàm trong utils/managementQuery, ném Error khi URL sai.
const useUrlFilters = (reader) => {
  const [params, setParams] = useSearchParams();
  let query = null;
  let error = "";
  try {
    query = reader(params);
  } catch (invalid) {
    error = invalid.message;
  }

  const page = Number(query?.get("page") || 1);
  const goTo = (next) => {
    const updated = new URLSearchParams(query ?? undefined);
    if (next > 1) updated.set("page", String(next));
    else updated.delete("page");
    setParams(updated);
  };

  return { query, key: query ? query.toString() : null, error, page,
    apply: setParams, goTo, clear: () => setParams(new URLSearchParams()) };
};

export default useUrlFilters;
