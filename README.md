# Yami Perfume – Website bán nước hoa

Monorepo full-stack: **React + Vite** (frontend, cổng 5173) · **Node.js + Express** (backend, cổng 3000) · **MySQL 8.0.16+**.

Cần MySQL 8.0.16+ đang chạy. Tài khoản mặc định `root`, mật khẩu để trống (`DB_USER=root`, `DB_PASSWORD=`).
Chạy schema bằng dòng lệnh:
`mysql -u root --default-character-set=utf8mb4 < backend/database/schema.sql`.

## Cài đặt

```powershell
npm run install:all
```

1. Tạo CSDL: chạy `backend/database/schema.sql` (lệnh ở trên) – tạo 23 bảng.
2. Sao chép `backend/.env.example` → `backend/.env`, điền `DB_USER`, `DB_PASSWORD`, `JWT_SECRET` (≥ 32 byte) và `UPLOAD_PUBLIC_BASE_URL` (vd. `http://localhost:3000`, địa chỉ phục vụ ảnh Manager tải lên):
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
3. Sao chép `frontend/.env.example` → `frontend/.env`.
4. Chạy seeder trong thư mục `backend` (mỗi lệnh chạy lần 2 phải báo tạo 0 bản ghi):

```powershell
cd backend; npm run seed; npm run verify:seed; npm run seed:catalog; npm run seed:search; npm run seed:checkout; npm run seed:payment
npm run seed:products -- --hide-demo; npm run seed:reviews
npm run seed:coupons
```

`npm run seed:coupons` nạp 3 mã NOEL10/NOEL20/NOEL50 (giảm 10/20/50% tiền hàng trước VAT 8%, mỗi khách dùng 1 lần, hiệu lực 01/12/2026 – 31/01/2027). **Với CSDL đã tạo từ trước**, chạy thêm `npm run migrate:vat` (thêm cột `orders.vat_amount`) và `npm run migrate:coupon-stock` (thêm cột `coupons.initial_usage_limit`) trước `npm run seed:coupons`.

5. Chạy cả hai phía từ thư mục gốc: `npm run dev`.

Tài khoản mẫu (chỉ dùng trên máy phát triển): `customer01@example.com`, `customer02@example.com`,
`manager01@example.com`, `admin01@example.com` – mật khẩu `Demo@123`.

## Dữ liệu sản phẩm

`npm run seed:products` nạp 310 sản phẩm, 50 thương hiệu và 5 danh mục từ `backend/database/catalog-products.json`.
`--hide-demo` chuyển sản phẩm, danh mục và thương hiệu mẫu (B5...) sang INACTIVE để cửa hàng chỉ hiện dữ liệu này; không xóa bản ghi nào.
`--refresh-text` ghi lại mô tả từ file JSON cho các sản phẩm `YP-` đã có.

- Dữ liệu nguồn chỉ cho biết còn/hết hàng: sản phẩm còn hàng được gán tồn kho 20.
- Ảnh chỉ lưu URL, không tải về. Ảnh nào không tải được thì giao diện hiện "Chưa có ảnh".

## Đánh giá mẫu

`npm run seed:reviews` tạo 24 tài khoản khách mẫu (`reviewer01@example.com`... mật khẩu `Demo@123`),
mỗi sản phẩm đang bán nhận 3 đến 8 đánh giá kèm đơn hàng COMPLETED tương ứng (mã đơn bắt đầu bằng `DG-`),
vì mỗi đánh giá phải gắn với một sản phẩm đã mua. Điểm và nội dung sinh cố định từ id sản phẩm, nên chạy lại cho cùng kết quả
và không tạo trùng. Các đơn này cũng được tính vào thống kê doanh thu của trang quản trị.

## Giao diện

Giao diện Giáng sinh được làm lại theo skill [Hallmark](https://github.com/Nutlope/hallmark) (theme Atelier, nhấn màu xanh thông và đỏ nhựa ruồi).
Token màu, font ở `frontend/src/styles/tokens.css`; quyết định thiết kế ghi ở đầu `frontend/src/styles/global.css`.
## Kiểm thử

- Backend: `cd backend; npm test` (46 test, không cần MySQL).
- Frontend: `cd frontend; npm test; npm run build`.

Ảnh sản phẩm Manager tải lên được lưu ở `backend/uploads/products/` (WebP) và không commit.
Collection Postman: `docs/postman/yami-perfume.postman_collection.json`.

Xem thêm `docs/api-documentation.md`, `docs/database-design.md`, `docs/project-plan.md` và `docs/BAO-CAO-TIEN-DO.md`.
