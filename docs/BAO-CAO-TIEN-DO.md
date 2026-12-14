# BÁO CÁO TIẾN ĐỘ – ĐỒ ÁN WEBSITE BÁN NƯỚC HOA (YAMI PERFUME)

- **Người thực hiện:** Chính
- **Ngày cập nhật:** 14/12/2026
- **Phạm vi đã làm:** Buổi 01 → Buổi 16 và phần mở rộng "Quản lý đơn + Mã giảm giá" (đã chạy thử API và trình duyệt trên MariaDB 10.11; chưa chạy thử trên MySQL 8)
- **Công nghệ:** React 19 + Vite 8 · Node.js + Express 5 · MySQL 8.0.16+ · JWT + bcrypt
- **Mã nguồn:** https://github.com/NyaakoYami/perfume-shop (nhánh `main`)

## 1. Bảng tiến độ theo buổi

| Buổi | Nội dung | Người làm | Trạng thái | Đã kiểm tra | Ghi chú |
|---|---|---|---|---|---|
| 01 | Setup monorepo, Express, Vite, Axios, Router, `.gitignore`, VS Code, Git/GitHub | Chính | ✅ Hoàn thành | ✅ Backend kết nối CSDL, frontend build | Đã push GitHub |
| 02 | Phân tích CSDL, `schema.sql` đủ 23 bảng (PK, FK, UNIQUE, CHECK) | Chính | ✅ Hoàn thành | ✅ 23 bảng InnoDB/utf8mb4; NOT NULL, FK, CHECK từ chối dữ liệu sai | Chạy trên MySQL 8.0.16+ |
| 03 | Seeder vai trò + 4 tài khoản, đăng ký/đăng nhập JWT, hồ sơ, `requireAuth`, `authorize` | Chính | ✅ Hoàn thành | ✅ seed 2 lần, verify:seed, 401/403/409 | |
| 04 | CRUD danh mục, sản phẩm, bộ ảnh, ngừng/khôi phục, API quản lý, seeder catalog | Chính | ✅ Hoàn thành | ✅ Phân quyền, trùng SKU, xóa danh mục đang dùng | Seeder dữ liệu nước hoa |
| 05 | Tìm kiếm, lọc, sắp xếp, phân trang, API thương hiệu, seeder B5 | Chính | ✅ Hoàn thành | ✅ Toàn bộ số liệu kỳ vọng của tài liệu (12, 4/6/2, 1/9/3/8/4…) | |
| 06 | Giỏ hàng trong CSDL, đặt hàng COD, trừ kho trong transaction, lịch sử đơn | Chính | ✅ Hoàn thành | ✅ Tổng 530000.00, snapshot, 2 Customer tranh hàng cuối (201 + 409) | |
| 07 | Quản lý trạng thái đơn, hủy + hoàn kho, thu COD, thanh toán mô phỏng, đánh giá + kiểm duyệt | Chính | ✅ Hoàn thành | ✅ Hủy đồng thời hoàn kho 1 lần, FAILED → SUCCESS, ẩn/hiện đánh giá | `ENABLE_MOCK_PAYMENT=true` |
| 08 | Layout React: Header, Sidebar, Footer, menu mobile, route, trang 404 | Chính | ✅ Hoàn thành | ✅ Trình duyệt, 375px | |
| 09 | Đăng ký/đăng nhập giao diện, khôi phục phiên, route guard theo vai trò, hồ sơ | Chính | ✅ Hoàn thành | ✅ Với backend thật | |
| 10 | Danh sách + chi tiết sản phẩm, ảnh, đánh giá, thêm vào giỏ | Chính | ✅ Hoàn thành | ✅ Với backend thật | |
| 11 | Bộ lọc theo URL, trang giỏ hàng: sửa số lượng, xóa, tạm tính | Chính | ✅ Hoàn thành | ✅ Với backend thật | Đã sửa lỗi ô danh mục |
| 12 | Checkout COD/SIMULATED, danh sách đơn `has_next`, chi tiết đơn + lịch sử, hủy đơn, đánh giá sau mua | Chính | ✅ Hoàn thành (code) | ✅ Đã chạy thử API + trình duyệt (desktop, 375px) | `useAccountRequest`, `useAccountAction` |
| 13 | Upload ảnh (multer + sharp, WebP), `expected_stock_quantity` khi PUT, bảng/form sản phẩm, danh mục, tổng quan catalog | Long | ✅ Hoàn thành | ✅ MySQL 8.4 thật: 29/29 ca, kho cạnh tranh 409; giao diện 1280/375px | Cần `UPLOAD_PUBLIC_BASE_URL` |
| 14 | Quản lý đơn: lọc q/status/payment/from/to ở máy chủ, chi tiết, chuyển bước, hủy + hoàn kho, thu COD | Long | ✅ Hoàn thành | ✅ 22/22 ca, xử lý vs hủy đồng thời hoàn kho 1 lần | |
| 15 | Quản trị người dùng `/api/admin`, tạo Manager, đổi role/status, khóa chung ADMIN; giao diện Admin | Long | ✅ Hoàn thành | ✅ 33/33 ca, hai Admin khóa nhau còn 1 ACTIVE, rollback THU_ROLLBACK_BUOI_15 | |
| 16 | Thanh toán mô phỏng + đánh giá: API `GET /management/orders/:id/payments`, `GET /reviews/my-reviews`; giao diện đơn/thanh toán, Đánh giá của tôi, kiểm duyệt đánh giá | Chính | ✅ Hoàn thành (code) | ✅ Đã chạy thử FAILED → SUCCESS | `ENABLE_MOCK_PAYMENT=true` |
| 16+ | Quản lý đơn hàng cho Manager (tăng/giảm/thêm/bớt sản phẩm, áp/gỡ mã), mã giảm giá NOEL10/20/50 + VAT 8%, trang tạo/sửa mã giảm giá, tổng quan quản lý, đánh giá kèm liên kết tới đơn hàng, chặn dùng lại mã theo từng khách | Chính | ✅ Hoàn thành | ✅ `npm test` backend + frontend, API và trình duyệt | `npm run migrate:vat`, `npm run seed:coupons`; menu Admin hiện đủ chức năng bán hàng |
| – | Giao diện Giáng sinh (Hallmark) | Chính | ✅ Hoàn thành | ✅ Xem thử desktop | Đã merge qua PR |

Chi tiết: `docs/test-results.md`. Kịch bản API tự động 96/96 ca đạt; `npm test` backend 46/46, frontend 7/7; frontend build thành công.

## 2. Việc CHƯA làm / cần làm tiếp

### 2.1. Phần còn thiếu của Buổi 01–11
| # | Công việc | Buổi |
|---|---|---|
| 1 | Thử rollback bằng dòng `throw new Error("THU_ROLLBACK_...")` tạm thời | 04, 06, 07 |
| 2 | Thử token hết hạn (`expiresIn` 5s) và tài khoản LOCKED | 03, 09 |
| 3 | ~~Tạo và export collection Postman~~ – ✅ Long, `docs/postman/` | 03–07 |
| 4 | ~~`docs/database-design.md`, `docs/project-plan.md`~~ – ✅ Long | 02, 08 |
| 5 | Chụp ảnh desktop/mobile các trang để nộp | 08–11 |
| 6 | Tạo nhánh `develop`/`feature/*` và làm việc qua Pull Request | 01 |
| 7 | Điền checklist cuối mỗi tài liệu (tên: Chính) và ghi ngày hoàn tất | 01–11 |

### 2.2. Các buổi tiếp theo (chưa bắt đầu)
| Buổi | Nội dung dự kiến | Trạng thái |
|---|---|---|
| 12 | Trang Checkout và Lịch sử đơn hàng | ✅ Đã viết code – cần chạy thử với MySQL (mục 1) |
| 13 | Upload ảnh, quản lý sản phẩm và danh mục | ✅ Long – xem bảng mục 1 |
| 14–15 | Quản lý đơn hàng (Manager), quản trị người dùng (Admin) | ✅ Long – xem bảng mục 1 |
| 16 | Thanh toán mô phỏng, giao diện đánh giá | ✅ Đã viết code – cần chạy thử với MySQL (mục 1) |
| 17–18 | Thống kê/cấu hình hệ thống, kiểm thử toàn hệ thống (chưa có tài liệu) | ⏳ Chưa làm |
| 19 | Deploy; SPA fallback | 🟡 Đã thêm `frontend/vercel.json` (rewrite về `index.html`); chưa deploy |
| – | Bảng mở rộng chưa có API: addresses, coupons, notifications, audit_logs, system_settings, comments, review_images | ⏳ Chưa làm |

## 3. Điều chỉnh so với tài liệu mẫu
1. **Phân quyền theo từng route** ở `productRoutes`, `categoryRoutes`, `purchaseActionRoutes` thay cho `router.use(...)`.
   Nếu giữ nguyên mẫu, API đánh giá `GET/POST /api/products/:id/reviews` (Buổi 07) bị chặn 401/403.
2. **Bộ lọc sản phẩm (Buổi 11):** thêm trạng thái tải danh mục vào `key` của `ProductFilters` để ô Danh mục hiển thị đúng khi mở URL có `category`.
3. **Tên cửa hàng:** Yami Perfume (thay GreenShop), dữ liệu mẫu là nước hoa; khóa phiên `yami.accessToken`.
4. **`AuthProvider`:** `signOut` bọc `useCallback` để `useCart` không gọi lại effect liên tục.
