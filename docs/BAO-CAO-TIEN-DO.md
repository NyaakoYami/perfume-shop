# BÁO CÁO TIẾN ĐỘ – ĐỒ ÁN WEBSITE BÁN NƯỚC HOA (YAMI PERFUME)

- **Người thực hiện:** Chính
- **Ngày cập nhật:** 25/11/2026
- **Phạm vi đã làm:** Buổi 01 → Buổi 11 (theo 11 tài liệu hướng dẫn)
- **Công nghệ:** React 19 + Vite 8 · Node.js + Express 5 · MySQL 8 · JWT + bcrypt

## 1. Bảng tiến độ theo buổi

| Buổi | Nội dung | Người làm | Trạng thái code | Đã kiểm tra | Ghi chú |
|---|---|---|---|---|---|
| 01 | Setup monorepo, Express, Vite, Axios, Router, `.gitignore`, VS Code, Git/GitHub | Chính | ✅ Hoàn thành | ✅ Backend khởi động, frontend build | Đã push lên github.com/NyaakoYami/perfume-shop (nhánh `main`) |
| 02 | Phân tích CSDL, `schema.sql` đủ 23 bảng (PK, FK, UNIQUE, CHECK) | Chính | ✅ Hoàn thành | ⚠️ Chưa chạy trên MySQL | Máy hiện chưa cài MySQL |
| 03 | Seeder vai trò + 4 tài khoản, đăng ký/đăng nhập JWT, hồ sơ, `requireAuth`, `authorize` | Chính | ✅ Hoàn thành | ✅ Unit test validation, 401/400 | Cần chạy `seed`, `verify:seed` trên MySQL |
| 04 | CRUD danh mục, sản phẩm, bộ ảnh, ngừng/khôi phục, API quản lý, seeder catalog | Chính | ✅ Hoàn thành | ✅ Unit test validation | Seeder dùng dữ liệu nước hoa |
| 05 | Tìm kiếm, lọc, sắp xếp, phân trang, API thương hiệu, seeder B5 | Chính | ✅ Hoàn thành | ✅ Unit test parser query + escape LIKE | Bộ B5 đổi tên theo nước hoa, giữ cấu trúc 15 SP/12 công khai |
| 06 | Giỏ hàng trong CSDL, đặt hàng COD, trừ kho trong transaction, lịch sử đơn | Chính | ✅ Hoàn thành | ✅ Unit test tính tiền BigInt, validation | Chưa thử tranh kho 2 Customer trên MySQL |
| 07 | Quản lý trạng thái đơn, hủy + hoàn kho, thu COD, thanh toán mô phỏng, đánh giá + kiểm duyệt | Chính | ✅ Hoàn thành | ✅ Unit test validation | Cần `ENABLE_MOCK_PAYMENT=true` trong `.env` |
| 08 | Layout React: Header, Sidebar, Footer, menu mobile, route, trang 404 | Chính | ✅ Hoàn thành | ✅ Chạy trên trình duyệt, 375px | |
| 09 | Đăng ký/đăng nhập giao diện, khôi phục phiên, route guard theo vai trò, hồ sơ | Chính | ✅ Hoàn thành | ✅ Đăng nhập → quay lại đúng trang | Kiểm tra bằng API giả lập |
| 10 | Danh sách + chi tiết sản phẩm, ảnh, đánh giá, thêm vào giỏ | Chính | ✅ Hoàn thành | ✅ Chạy trên trình duyệt | Kiểm tra bằng API giả lập |
| 11 | Bộ lọc theo URL, trang giỏ hàng: sửa số lượng, xóa, tạm tính | Chính | ✅ Hoàn thành | ✅ Chạy trên trình duyệt | Đã sửa lỗi ô danh mục không giữ giá trị khi tải lại URL |

Kết quả kiểm thử tự động: `npm test` ở backend **27/27 đạt**; `npm run build` ở frontend **thành công**.
Giao diện Buổi 08–11 được chạy thử trên trình duyệt với một API giả lập (không có MySQL), nên luồng thật với CSDL vẫn cần chạy lại.

## 2. Việc CHƯA làm / cần làm tiếp

### 2.1. Cần làm ngay khi có MySQL (thuộc Buổi 01–11)
| # | Công việc | Buổi |
|---|---|---|
| 1 | Cài MySQL 8.0.16+, chạy `schema.sql`, xác nhận `table_count = 23`, thử các câu INSERT sai để kiểm tra ràng buộc | 02 |
| 2 | Tạo `backend/.env` (DB_USER, DB_PASSWORD, JWT_SECRET ≥ 32 byte, ENABLE_MOCK_PAYMENT=true) | 01, 03, 07 |
| 3 | Chạy các seeder 2 lần (`seed`, `verify:seed`, `seed:catalog`, `seed:search`, `seed:checkout`, `seed:payment`) | 03–07 |
| 4 | Kiểm thử Postman theo từng buổi, lưu collection (xóa token trước khi export) | 03–07 |
| 5 | Thử rollback (`THU_ROLLBACK_...`), 2 Customer cùng mua hàng cuối, hủy + SUCCESS đồng thời | 04, 06, 07 |
| 6 | Chạy lại toàn bộ luồng giao diện với backend thật | 09–11 |
| 7 | Viết `docs/test-results.md`, `docs/database-design.md` (kết quả SHOW TABLES/SHOW CREATE TABLE), `docs/project-plan.md`, chụp ảnh desktop/mobile | 02, 06–11 |
| 8 | Tạo nhánh `develop`/`feature/*` và làm việc qua Pull Request (đã `git init` và push `main`) | 01 |
| 9 | Thay MariaDB của XAMPP bằng MySQL 8.0.16+ (tài liệu yêu cầu MySQL 8; XAMPP hiện là MariaDB 10.11) | 02 |
| 10 | Điền checklist cuối mỗi tài liệu (tên: Chính) và ghi ngày hoàn tất | 01–11 |

### 2.2. Các buổi tiếp theo (chưa bắt đầu)
| Buổi | Nội dung dự kiến | Trạng thái |
|---|---|---|
| 12 | Trang Checkout (người nhận, vận chuyển, thanh toán, tạo đơn) và Lịch sử đơn hàng | ⏳ Chưa làm – `/checkout`, `/orders` đang là trang tạm |
| 13 | Upload ảnh sản phẩm từ thiết bị; giao diện quản lý sản phẩm | ⏳ Chưa làm |
| 14 | Giao diện Manager/Admin (quản lý đơn, danh mục, đánh giá) | ⏳ Chưa làm – `/manager`, `/admin` đang là trang tạm |
| 16 | Tích hợp thanh toán Sandbox thật, giao diện đánh giá | ⏳ Chưa làm |
| 19 | Deploy, cấu hình SPA fallback | ⏳ Chưa làm |
| – | Bảng mở rộng chưa có API: addresses, coupons, notifications, audit_logs, system_settings, comments, review_images | ⏳ Chưa làm |

## 3. Điều chỉnh so với tài liệu mẫu
1. **Phân quyền theo từng route** ở `productRoutes`, `categoryRoutes`, `purchaseActionRoutes` thay cho `router.use(...)`.
   Nếu giữ nguyên mẫu, API đánh giá `GET/POST /api/products/:id/reviews` (Buổi 07) bị chặn 401/403.
2. **Bộ lọc sản phẩm (Buổi 11):** thêm trạng thái tải danh mục vào `key` của `ProductFilters` để ô Danh mục hiển thị đúng khi mở URL có `category`.
3. **Tên cửa hàng:** Yami Perfume (thay GreenShop), dữ liệu mẫu là nước hoa; khóa phiên `yami.accessToken`.
4. **`AuthProvider`:** `signOut` bọc `useCallback` để `useCart` không gọi lại effect liên tục.
