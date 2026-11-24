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
| POST | /orders | Customer | cart_item_ids, recipient_*, shipping_address, shipping_method_id, payment_method (COD/SIMULATED), note → 201 |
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
| GET | /management/reviews | Manager/Admin |
| PATCH | /management/reviews/:id/status | Manager/Admin – VISIBLE/HIDDEN (+reason) |

## Điều chỉnh so với tài liệu mẫu
- `productRoutes`, `categoryRoutes`, `purchaseActionRoutes` gắn middleware xác thực **theo từng route** thay vì `router.use(...)`.
  Lý do: với `router.use` trong `productRoutes`, request `GET/POST /api/products/:productId/reviews` của Buổi 07 bị chặn 401/403
  trước khi tới `purchaseActionRoutes`; còn `router.use` ở router gắn tại `/api` biến mọi URL sai thành 401 thay vì 404.
- Route thử `/api/users/role-check` (Buổi 03) đã được xóa sau kiểm thử theo yêu cầu tài liệu.
