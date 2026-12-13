// Phân trang theo has_next (máy chủ không trả tổng số dòng).
const Pager = ({ page, hasNext, onPage, label = "Phân trang" }) => {
  if (page <= 1 && !hasNext) return null;
  return (
    <nav className="catalog-actions" aria-label={label}>
      <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Trang trước</button>
      <span>Trang {page}</span>
      <button type="button" disabled={!hasNext} onClick={() => onPage(page + 1)}>
        Trang sau</button>
    </nav>
  );
};

export default Pager;
