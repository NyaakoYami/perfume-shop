# Tài liệu API – Yami Perfume

Base URL: `http://localhost:3000/api`. Thành công: `{ success: true, data }`; lỗi: `{ success: false, message }`.
Mã lỗi: 400 dữ liệu sai · 401 thiếu/sai token · 403 sai vai trò/tài khoản khóa · 404 không tồn tại/không thuộc bạn · 409 trùng dữ liệu, vi phạm nghiệp vụ · 503 deadlock/timeout.

Luồng xử lý (từ Buổi 04): Router → Controller (kiểm tra đầu vào) → Service (nghiệp vụ, transaction) → Model (SQL có tham số).

## Xác thực (Buổi 03)
| Method | Đường dẫn | Quyền | Ghi chú |
|---|---|---|---|
| POST | /auth/register | Guest | full_name, email, phone, password → 201 Customer |
| POST | /auth/login | Guest | → accessToken (JWT HS256, 1 giờ), user |
| GET | /users/me | Đã đăng nhập | hồ sơ của chính mình |
| PUT | /users/me | Đã đăng nhập | chỉ full_name, phone (phone có thể null) |

## Danh mục, sản phẩm, thương hiệu (Buổi 04–05)
| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | /categories, /categories/:id | Công khai (ACTIVE) |
| POST/PUT/DELETE | /categories[/:id] | Manager/Admin (DELETE → 409 nếu còn tham chiếu) |
| GET | /products | Công khai – search, category, brand, minPrice, maxPrice, inStock, onSale, sort, page, limit; trả `data` + `pagination` |
| GET | /products/:id | Công khai – kèm `images` |
| POST/PUT | /products[/:id] | Manager/Admin – body đầy đủ, giá dạng chuỗi "123.00", images 0–10 URL |
| PATCH | /products/:id/status | Manager/Admin – chỉ `status` |
| DELETE | /products/:id | Manager/Admin – chuyển DISCONTINUED |
| GET | /management/categories, /management/products[/:id] | Manager/Admin – mọi trạng thái |
| GET | /brands | Công khai |

## Giỏ hàng, đặt hàng (Buổi 06)
| Method | Đường dẫn | Quyền | Ghi chú |
|---|---|---|---|
| GET | /cart | Customer | items, subtotal, can_checkout |
| POST | /cart | Customer | product_id, quantity – **cộng dồn** |
| PUT | /cart/:id | Customer | quantity – **số lượng đích**, id = cart_items.id |
| DELETE | /cart/:id, /cart | Customer | xóa một dòng / cả giỏ |
| GET | /checkout/options | Customer | vận chuyển + phương thức thanh toán ACTIVE |
| POST | /orders | Customer | cart_item_ids, recipient_*, shipping_address, shipping_method_id, payment_method (COD/SIMULATED), note, `coupon_code` (tùy chọn, tự viết hoa) → 201; trả thêm discount_amount, vat_amount, coupon_code |
| GET | /orders/my-orders | Customer | page, limit (≤ 50) – pagination.has_next |
| GET | /orders/:id | Customer sở hữu | chi tiết, snapshot order_items, lịch sử |

## Quản lý đơn, thanh toán, đánh giá (Buổi 07)
| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | /management/orders[/:id] | Manager/Admin |
| PATCH | /management/orders/:id/status | Manager/Admin – đi từng bước, không lùi |
| PATCH | /orders/:id/cancel, /management/orders/:id/cancel | Customer sở hữu / Manager – reason; hoàn kho 1 lần |
| GET/POST | /orders/:id/payments | Customer sở hữu – tạo/dùng lại phiên SIMULATED |
| POST | /management/orders/:id/simulate-payment | Manager/Admin – transaction_code, status SUCCESS/FAILED (cần ENABLE_MOCK_PAYMENT=true) |
| POST | /management/orders/:id/collect-cod | Manager/Admin – body {} |
| GET | /products/:productId/reviews | Công khai – items, summary, pagination |
| POST | /products/:productId/reviews | Customer – order_item_id của đơn COMPLETED |
| PUT/DELETE | /reviews/:id | Customer sở hữu |
| GET | /admin/stats | Admin | totals (doanh thu, số đơn, đơn hôm nay, chờ xác nhận, khách), by_status, by_month (6 tháng), top_products (5) |
| GET | /management/reviews | Manager/Admin |
| PATCH | /management/reviews/:id/status | Manager/Admin – VISIBLE/HIDDEN (+reason) |

## Quản lý catalog và tải ảnh (Buổi 13 – Long)
| Method | Đường dẫn | Quyền | Ghi chú |
|---|---|---|---|
| POST | /management/uploads | Manager/Admin | `multipart/form-data`, trường `image`, 1 tệp JPEG/PNG/WebP/GIF ≤ 5 MB → 201 `{ url }`. Máy chủ đọc nội dung bằng sharp, chuyển WebP (cạnh dài ≤ 1600px), lưu `backend/uploads/products/<uuid>.webp`, phục vụ ở `/uploads/...`. Thiếu tệp, sai loại, quá 5 MB, không phải ảnh → 400 |
| PUT | /products/:id | Manager/Admin | Thêm trường tùy chọn `expected_stock_quantity` (số nguyên ≥ 0): tồn kho lúc mở form. Khác tồn kho hiện tại (đọc `FOR UPDATE`) → **409**, không ghi gì. Không gửi thì giữ cách cũ của Buổi 04 |

Biến môi trường mới: `UPLOAD_PUBLIC_BASE_URL` (vd. `http://localhost:3000`), tùy chọn `UPLOAD_DIR`. Thư mục `backend/uploads/` không commit.

## Quản lý đơn hàng (Buổi 14 – Long)
| Method | Đường dẫn | Quyền | Ghi chú |
|---|---|---|---|
| GET | /management/orders | Manager/Admin | Query: `q` (mã đơn, tên/điện thoại người nhận, email khách; ≤ 100 ký tự), `status` (trạng thái đơn), `payment` (UNPAID/PAID/FAILED/REFUNDED), `from`, `to` (`YYYY-MM-DD`, `to` tính đến hết ngày), `page`, `limit` (≤ 50). Lọc trong `WHERE` trước `LIMIT`. Tham số lạ/lặp, ngày không có thật, `from` > `to` → 400. Mỗi dòng có thêm `customer_email`, `recipient_phone`, `payment_method` |

## Quản trị người dùng (Buổi 15 – Long)
Router `adminUserRoutes` gắn tại `/api/admin` (trước `purchaseActionRoutes`), mọi route cần Admin (401/403). Không bao giờ trả `password_hash`.

| Method | Đường dẫn | Ghi chú |
|---|---|---|
| GET | /admin/users | `q` (họ tên, email, điện thoại), `role` (CUSTOMER/MANAGER/ADMIN), `status` (ACTIVE/LOCKED/DISABLED), `page`, `limit` – `pagination.has_next` |
| GET | /admin/users/:id | Thêm `order_count`; không có → 404 |
| POST | /admin/managers | `full_name, email, phone, password` (cùng quy tắc đăng ký) → 201 tài khoản MANAGER; trùng email/điện thoại → 409 |
| PATCH | /admin/users/:id/role | `{ role }` |
| PATCH | /admin/users/:id/status | `{ status }` |

Quy tắc khi đổi vai trò/trạng thái (`adminUserService.change`, một transaction):
1. Khóa dòng `ADMIN` của bảng `roles` (`FOR UPDATE`) – khóa chung để các thao tác phân quyền chạy lần lượt.
2. Đọc lại Admin đang thao tác: không còn ACTIVE ADMIN (vừa bị Admin khác khóa) → 403.
3. Tự đổi chính mình → 409. Thay đổi làm mất Admin ACTIVE cuối cùng → 409.
4. Gửi lại giá trị đang có → 200, không ghi.

Token cũ của tài khoản bị khóa vẫn hợp lệ về chữ ký, nhưng `requireAuth` đọc trạng thái trong CSDL ở mỗi request nên trả 403 ngay; mở khóa thì token cũ dùng lại được đến khi hết hạn.

## Collection Postman
`docs/postman/yami-perfume.postman_collection.json` – Buổi 03–07 và 13–15, chạy lần lượt theo thư mục.
Trước khi chạy, điền biến `demoPassword` (mật khẩu tài khoản mẫu ở README). Token và mật khẩu đã xóa trước khi export.

## Điều chỉnh so với tài liệu mẫu
- `productRoutes`, `categoryRoutes`, `purchaseActionRoutes` gắn middleware xác thực **theo từng route** thay vì `router.use(...)`.
  Lý do: với `router.use` trong `productRoutes`, request `GET/POST /api/products/:productId/reviews` của Buổi 07 bị chặn 401/403
  trước khi tới `purchaseActionRoutes`; còn `router.use` ở router gắn tại `/api` biến mọi URL sai thành 401 thay vì 404.
- Route thử `/api/users/role-check` (Buổi 03) đã được xóa sau kiểm thử theo yêu cầu tài liệu.


## Mã giảm giá, VAT và quản lý đơn (mở rộng)

Công thức: `Giảm giá = tiền hàng × % (tối đa max_discount)` → `VAT 8% = (tiền hàng − giảm giá) × 8%` (chỉ tính trên tiền hàng, không tính phí ship) → `Tổng = tiền hàng − giảm giá + VAT + phí ship`. Làm tròn xuống theo đồng.

| Method | Đường dẫn | Quyền | Ghi chú |
|---|---|---|---|
| GET | /checkout/coupons | Customer | Mã đang chạy; mỗi mã có `used_by_user`, `can_use` (false nếu khách đã hết lượt) |
| POST | /checkout/coupon-preview | Customer | `{code, cart_item_ids}` → discount_amount, vat_amount, total. Không ghi dữ liệu |
| GET | /management/overview | Manager/Admin | Số liệu "việc cần xử lý": đơn chờ xác nhận/chờ thanh toán/đang chuẩn bị/đang giao, COD cần thu, sản phẩm sắp hết, đánh giá, mã đang chạy |
| GET | /management/coupons | Manager/Admin | page, limit – kèm `used_count`, `in_window` |
| POST | /management/coupons | Manager/Admin | code (A-Z, 0-9, `_`, `-`, 3–50 ký tự, tự viết hoa), description, discount_type (PERCENT/FIXED), discount_value, max_discount, min_order_amount, usage_limit (null = không giới hạn), usage_per_user (null = không giới hạn), start_date, end_date, status → 201; trùng mã → 409 |
| PUT | /management/coupons/:id | Manager/Admin | Sửa mọi trường trừ `code` |
| PUT | /management/orders/:id/items | Manager/Admin | `{items:[{product_id, quantity}], coupon_code?}` – bỏ trống `coupon_code` = giữ, `null` = gỡ mã, chuỗi = áp mã. Chỉ sửa được đơn PENDING_PAYMENT/PENDING_CONFIRMATION/CONFIRMED và chưa thanh toán (UNPAID/FAILED). Dòng cũ giữ giá chốt, dòng mới lấy giá hiện tại; kho điều chỉnh trong cùng transaction; ghi lịch sử đơn |
| GET | /management/reviews | Manager/Admin | Mỗi đánh giá kèm `order_id`, `order_code`, `order_status`, `customer_name`, `product_name` để mở đúng đơn đã mua |

Kiểm tra lượt dùng (409 kèm thông báo tiếng Việt): mã không tồn tại, tạm ngưng, ngoài thời gian, hết tổng lượt, **khách đã dùng hết lượt của mã** ("Bạn đã sử dụng mã NOEL50 rồi, mỗi khách chỉ dùng được 1 lần"), chưa đạt đơn tối thiểu. Hủy đơn sẽ trả lại lượt dùng.

### Hoàn đơn đã giao (Manager/Admin)

`PATCH /management/orders/:id/cancel` `{ reason }` nay còn dùng được cho đơn **DELIVERED** và **COMPLETED** (chỉ Manager/Admin; Customer vẫn chỉ hủy được đơn chưa xử lý và chưa thanh toán, đơn đã giao → 409):
- Đơn đã thu tiền (`payment_status = PAID`): `order_status = REFUNDED`, `payment_status = REFUNDED`, các lần thanh toán `SUCCESS` chuyển `REFUNDED`.
- Đơn COD đã giao nhưng chưa thu tiền: `order_status = CANCELLED`, không có khoản hoàn.
- Cả hai trường hợp: cộng lại tồn kho từng sản phẩm, trả lại lượt dùng mã giảm giá, ghi lịch sử đơn. Gọi lại lần hai trả kết quả cũ, không hoàn kho thêm. Đơn hoàn không tính vào doanh thu.

### Quản lý số lượng còn lại và trạng thái mã giảm giá

| Method | Đường dẫn | Quyền | Ghi chú |
|---|---|---|---|
| PATCH | /management/coupons/:id | Manager/Admin | `{ remaining?, status? }` (ít nhất một trường). `remaining` là số lượt còn lại (số nguyên ≥ 0), lưu thành `usage_limit = đã dùng + remaining`; không được vượt **tổng ban đầu − đã dùng** (vượt → 409 kèm mức tối đa). Mã không giới hạn lượt → 409. `status` = ACTIVE/INACTIVE |

`GET /management/coupons` trả thêm `initial_usage_limit` (tổng lượt lúc nhập) và `remaining` (null nếu không giới hạn). `PUT /management/coupons/:id` đặt lại tổng ban đầu và không cho nhỏ hơn số lượt đã dùng (409). CSDL cũ chạy `npm run migrate:coupon-stock` một lần.

### Quy trình xác nhận đơn và mã đơn

- **Mã đơn** dài 20 ký tự: `YP` + 6 ký tự ngẫu nhiên + `HHmm` + `ddMMyyyy` (giờ phút rồi ngày tháng năm của đơn, không có `/` và `:`), ví dụ `YPN6CDWW211414122026`. Đơn cũ giữ mã cũ.
- **Thanh toán khi nhận hàng (COD):** đơn tạo ở `PENDING_CONFIRMATION`, chờ **Manager hoặc Admin** xác nhận bằng `PATCH /management/orders/:id/status` với `CONFIRMED`; các bước sau hai vai trò đều làm được. Lịch sử ghi "Admin cập nhật đơn" hoặc "Manager cập nhật đơn".
- **Thanh toán online mô phỏng** (khi `ENABLE_MOCK_PAYMENT=true`): `POST /orders` tạo đơn đã thanh toán (`payment_status = PAID`, giao dịch `SUCCESS`) và chuyển luôn sang `PROCESSING` (Đang chuẩn bị), lịch sử ghi "tự động xác nhận". Giao diện khách hiện "Đặt hàng thành công". Cổng mô phỏng của Manager (đơn `PENDING_PAYMENT` cũ) khi cho kết quả thành công cũng chuyển thẳng sang `PROCESSING`.
