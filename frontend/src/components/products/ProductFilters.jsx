import { useState } from "react";
import { readQuery } from "../../utils/discoveryQuery";

const ProductFilters = ({ query, categories, apply, categoriesLoading }) => {
  const [message, setMessage] = useState("");
  const selected = query.get("category") ?? "";
  const missing = selected && !categories.some((item) =>
    String(item.id) === selected);

  const submit = (event) => {
    event.preventDefault();
    const raw = new URLSearchParams(new FormData(event.currentTarget));
    raw.set("page", "1");
    try {
      apply(readQuery(raw));
      setMessage("");
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <form className="shopping-filters" onSubmit={submit}>
      <label>Tìm tên hoặc SKU
        <input name="search" defaultValue={query.get("search") ?? ""} />
      </label>
      <label>Danh mục
        <select name="category" defaultValue={selected}
          disabled={categoriesLoading}>
          <option value="">Tất cả danh mục</option>
          {missing && <option value={selected}>Danh mục ID {selected}</option>}
          {categories.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </select>
      </label>
      <label>Giá từ
        <input name="minPrice" inputMode="decimal"
          defaultValue={query.get("minPrice") ?? ""} />
      </label>
      <label>Giá đến
        <input name="maxPrice" inputMode="decimal"
          defaultValue={query.get("maxPrice") ?? ""} />
      </label>
      <label>Sắp xếp
        <select name="sort" defaultValue={query.get("sort") ?? "newest"}>
          <option value="newest">Mới nhất</option>
          <option value="price_asc">Giá tăng dần</option>
          <option value="price_desc">Giá giảm dần</option>
          <option value="name_asc">Tên A đến Z</option>
          <option value="name_desc">Tên Z đến A</option>
        </select>
      </label>
      <div className="catalog-actions">
        <button type="submit" disabled={categoriesLoading}>Áp dụng</button>
        <button type="button" onClick={() => apply(new URLSearchParams())}>
          Xóa bộ lọc
        </button>
      </div>
      {message && <p role="alert">{message}</p>}
    </form>
  );
};

export default ProductFilters;
