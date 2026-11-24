# BÁO CÁO TIẾN ĐỘ – ĐỒ ÁN WEBSITE BÁN NƯỚC HOA (YAMI PERFUME)

- **Người thực hiện:** Chính
- **Ngày cập nhật:** 25/11/2026
- **Phạm vi đã làm:** Buổi 01 → Buổi 11 (theo 11 tài liệu hướng dẫn)
- **Công nghệ:** React 19 + Vite 8 · Node.js + Express 5 · MariaDB 10.11 (XAMPP) · JWT + bcrypt
- **Mã nguồn:** https://github.com/NyaakoYami/perfume-shop (nhánh `main`)

## 1. Bảng tiến độ theo buổi

| Buổi | Nội dung | Người làm | Trạng thái | Đã kiểm tra | Ghi chú |
|---|---|---|---|---|---|
| 01 | Setup monorepo, Express, Vite, Axios, Router, `.gitignore`, VS Code, Git/GitHub | Chính | ✅ Hoàn thành | ✅ Backend kết nối CSDL, frontend build | Đã push GitHub |
| 02 | Phân tích CSDL, `schema.sql` đủ 23 bảng (PK, FK, UNIQUE, CHECK) | Chính | ✅ Hoàn thành | ✅ 23 bảng InnoDB/utf8mb4; NOT NULL, FK, CHECK từ chối dữ liệu sai | Chạy trên MariaDB của XAMPP |
| 03 | Seeder vai trò + 4 tài khoản, đăng ký/đăng nhập JWT, hồ sơ, `requireAuth`, `authorize` | Chính | ✅ Hoàn thành | ✅ seed 2 lần, verify:seed, 401/403/409 | |
| 04 | CRUD danh mục, sản phẩm, bộ ảnh, ngừng/khôi phục, API quản lý, seeder catalog | Chính | ✅ Hoàn thành | ✅ Phân quyền, trùng SKU, xóa danh mục đang dùng | Seeder dữ liệu nước hoa |
| 05 | Tìm kiếm, lọc, sắp xếp, phân trang, API thương hiệu, seeder B5 | Chính | ✅ Hoàn thành | ✅ Toàn bộ số liệu kỳ vọng của tài liệu (12, 4/6/2, 1/9/3/8/4…) | |
| 06 | Giỏ hàng trong CSDL, đặt hàng COD, trừ kho trong transaction, lịch sử đơn | Chính | ✅ Hoàn thành | ✅ Tổng 530000.00, snapshot, 2 Customer tranh hàng cuối (201 + 409) | |
| 07 | Quản lý trạng thái đơn, hủy + hoàn kho, thu COD, thanh toán mô phỏng, đánh giá + kiểm duyệt | Chính | ✅ Hoàn thành | ✅ Hủy đồng thời hoàn kho 1 lần, FAILED → SUCCESS, ẩn/hiện đánh giá | `ENABLE_MOCK_PAYMENT=true` |
| 08 | Layout React: Header, Sidebar, Footer, menu mobile, route, trang 404 | Chính | ✅ Hoàn thành | ✅ Trình duyệt, 375px | |
| 09 | Đăng ký/đăng nhập giao diện, khôi phục phiên, route guard theo vai trò, hồ sơ | Chính | ✅ Hoàn thành | ✅ Với backend thật | |
| 10 | Danh sách + chi tiết sản phẩm, ảnh, đánh giá, thêm vào giỏ | Chính | ✅ Hoàn thành | ✅ Với backend thật | |
| 11 | Bộ lọc theo URL, trang giỏ hàng: sửa số lượng, xóa, tạm tính | Chính | ✅ Hoàn thành | ✅ Với backend thật | Đã sửa lỗi ô danh mục |

Chi tiết: `docs/test-results.md`. Kịch bản API tự động 96/96 ca đạt; `npm test` backend 27/27; frontend build thành công.

## 2. Việc CHƯA làm / cần làm tiếp

### 2.1. Phần còn thiếu của Buổi 01–11
| # | Công việc | Buổi |
|---|---|---|
| 1 | Thử rollback bằng dòng `throw new Error("THU_ROLLBACK_...")` tạm thời | 04, 06, 07 |
| 2 | Thử token hết hạn (`expiresIn` 5s) và tài khoản LOCKED | 03, 09 |
| 3 | Tạo và export collection Postman (xóa token trước khi export) | 03–07 |
| 4 | Viết `docs/database-design.md` (kết quả SHOW TABLES/SHOW CREATE TABLE) và `docs/project-plan.md` (sơ đồ route, phân công) | 02, 08 |
| 5 | Chụp ảnh desktop/mobile các trang để nộp | 08–11 |
| 6 | Tạo nhánh `develop`/`feature/*` và làm việc qua Pull Request | 01 |
| 7 | Điền checklist cuối mỗi tài liệu (tên: Chính) và ghi ngày hoàn tất | 01–11 |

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
1. **CSDL:** dùng MariaDB 10.11 của XAMPP thay MySQL 8 (tài liệu yêu cầu MySQL 8.0.16+). Câu seed vai trò thêm `FROM DUAL` để chạy được trên cả hai.
   Trên MariaDB, xem mức cô lập bằng `SELECT @@tx_isolation;` thay cho `@@transaction_isolation`.
2. **Phân quyền theo từng route** ở `productRoutes`, `categoryRoutes`, `purchaseActionRoutes` thay cho `router.use(...)`.
   Nếu giữ nguyên mẫu, API đánh giá `GET/POST /api/products/:id/reviews` (Buổi 07) bị chặn 401/403.
3. **Bộ lọc sản phẩm (Buổi 11):** thêm trạng thái tải danh mục vào `key` của `ProductFilters` để ô Danh mục hiển thị đúng khi mở URL có `category`.
4. **Tên cửa hàng:** Yami Perfume (thay GreenShop), dữ liệu mẫu là nước hoa; khóa phiên `yami.accessToken`.
5. **`AuthProvider`:** `signOut` bọc `useCallback` để `useCart` không gọi lại effect liên tục.
