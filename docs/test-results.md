# Kết quả kiểm thử

- **Người thực hiện:** Chính
- **Ngày:** 25/11/2026
- **Môi trường:** Windows 10, Node.js 24, Brave

## Buổi 02 – Schema
| Kiểm tra | Kết quả |
|---|---|
| Số bảng trong `ecommerce_db` | 23 ✅ |
| Engine / collation | 23 bảng InnoDB, utf8mb4_unicode_ci ✅ |
| `INSERT roles (name) VALUES (NULL)` | ERROR 1048 – bị từ chối ✅ |
| `INSERT addresses` với user_id = -1 | ERROR 1452 (khóa ngoại) ✅ |
| `INSERT shipping_methods` base_fee = -1 | ERROR 4025 (CHECK) ✅ |
| Bản ghi sai được thêm | 0 ✅ |

## Seeder (chạy mỗi lệnh 2 lần)
| Lệnh | Lần 1 | Lần 2 |
|---|---|---|
| `npm run seed` | 4 tài khoản | 0 ✅ |
| `npm run verify:seed` | 4 dòng OK, đúng vai trò và mật khẩu băm ✅ | – |
| `npm run seed:catalog` | 3 danh mục, 5 sản phẩm | 0, 0 ✅ |
| `npm run seed:search` | 4 danh mục, 2 thương hiệu, 15 sản phẩm | 0, 0, 0 ✅ |
| `npm run seed:checkout` | shipping 1, payment 1 | 0, 0 ✅ |
| `npm run seed:payment` | Đã thêm SIMULATED | Giữ nguyên ✅ |

## API Buổi 03–07 (kịch bản tự động, 96 ca – tất cả đạt)
| Nhóm | Ca kiểm tra chính |
|---|---|
| B03 | Đăng ký 201, trùng 409, sai mật khẩu 401, PUT /me 200, gửi role_id 400, token bị sửa 401, không lộ password_hash |
| B04 | Management: không token 401, Customer 403, Manager 200; tạo danh mục/sản phẩm 201; SKU trùng 409; giá bán > giá gốc 400; INACTIVE → công khai 404; khôi phục ACTIVE; xóa danh mục đang dùng 409; ID `abc` 400 |
| B05 | search=B5 total 12; limit 5 → 3 trang (5/5/2), trang 1 giá tăng: ACC-01..04, MEN-01; page=999 rỗng; category/brand = 4/6/2; giá/tồn kho/giảm giá = 1/9/3/8/4; lọc kết hợp chỉ B5-MEN-03; newest = ACC-04; price_desc = WOMEN-04; `%` trả 0; HIDDEN/STOP/HIDDENCAT không công khai; tham số lạ 400 |
| B06 | Cộng dồn 2+1 = 3; PUT đặt = 2 (500000.00); subtotal 1300000.00; token B sửa dòng A 404; quantity "2" 400; Manager dùng giỏ 403; tự gửi total_amount 400; B đặt dòng của A 409; đơn COD 500000 + 30000 = 530000.00; kho giảm 2; gửi lại 409; chỉ xóa dòng đã mua; my-orders; B xem đơn A 404; **2 Customer cùng mua hàng cuối: một 201, một 409, kho = 0** |
| B07 | CONFIRMED → PROCESSING → SHIPPING → DELIVERED; gửi lại không thêm lịch sử; nhảy bước 409; COMPLETED trước thu COD 409; collect-cod 2 lần chỉ 1 giao dịch; lịch sử 6 dòng; **hủy đồng thời 2 request: kho hoàn đúng 1 lần**; SIMULATED: dùng lại phiên PENDING, FAILED → phiên mới → SUCCESS, FAILED sau SUCCESS 409, hủy đơn PAID 409; đánh giá: người khác 404, tạo 201, trùng 409, summary 1/5, rating 6 400, ẩn → không công khai, hiện lại, xóa 200, xóa lại 404 |

## Giao diện Buổi 08–11 (Brave/Chromium, backend thật)
| Thao tác | Kết quả |
|---|---|
| Mở `/cart` khi chưa đăng nhập | Chuyển `/login`, đăng nhập Customer quay lại `/cart` ✅ |
| `/products?search=B5&sort=price_asc` | 12 sản phẩm, 2 trang × 6, giá gạch ngang khi giảm, "Hết hàng" ✅ |
| `/products?page=abc` | Báo lỗi + nút Xóa bộ lọc, không gọi API ✅ |
| `/products?category=1` | Ô danh mục giữ đúng lựa chọn (đã sửa lỗi mẫu Buổi 11) ✅ |
| Giỏ có sản phẩm không còn bán | Hiện lý do, ẩn nút Checkout; Xóa dòng → đọc lại giỏ trống ✅ |
| Phiên cũ không hợp lệ khi tải trang | `/users/me` 401 → về chế độ khách ✅ |
| Màn hình 375px | Một cột, menu đóng/mở, không cuộn ngang ✅ |

## Kiểm thử tự động
- `cd backend; npm test` – 27/27 đạt (không cần CSDL).
- `cd frontend; npm run build` – thành công.

## Chưa kiểm thử
- Thử rollback bằng cách chèn tạm `throw new Error("THU_ROLLBACK_...")` (Buổi 04, 06, 07).
- Token hết hạn (đổi `expiresIn` thành 5s) và tài khoản LOCKED.
- Collection Postman (chưa export).

---

# Kết quả kiểm thử Buổi 13–15 (Long)

- **Người thực hiện:** Long
- **Ngày:** 13/12/2026
- **Môi trường:** Windows 10, Node.js 24, MySQL 8.4.7 (InnoDB, REPEATABLE READ), Chrome headless 1280px và 375px
- **Dữ liệu:** chạy đủ seeder trong README (`seed:products -- --hide-demo`, `seed:reviews`), 1695 đơn mẫu `DG-` có trước ngày kiểm thử
- **Cách chạy:** kịch bản gọi API thật và đối chiếu bằng truy vấn SQL; chạy 2 lần liên tiếp, **84/84 ca đạt cả 2 lần** (B13 29, B14 22, B15 33)

## Buổi 13 – Catalog và tải ảnh (29/29)
| Kiểm tra | Kết quả |
|---|---|
| Upload: không token / Customer / thiếu tệp | 401 / 403 / 400 ✅ |
| Tệp text đặt tên `.png`, tệp SVG, tệp 5 MB + 10 byte | 400 / 400 / 400 ✅ |
| PNG 2400×1800 (60 724 byte) | 201, lưu WebP 1600×1200, 3 486 byte; phục vụ kèm `X-Content-Type-Options: nosniff` ✅ |
| JPEG | 201 ✅ |
| `/uploads/../.env` | 404, không đọc được tệp ngoài thư mục ✅ |
| Tạo sản phẩm kèm 2 ảnh | 201, ảnh đầu là `thumbnail` ✅ |
| Đổi thứ tự ảnh / bỏ ảnh | `thumbnail` đổi theo ảnh đầu; `product_images` còn đúng 1 dòng ✅ |
| `expected_stock_quantity: "10"` (chuỗi) | 400 ✅ |
| **Kho cạnh tranh:** Manager mở form khi kho = 10 → khách đặt 1 đơn (kho 9) → Manager lưu kho 50 kèm `expected_stock_quantity: 10` | 409 "Tồn kho đã thay đổi thành 9…", kho vẫn 9 (sản phẩm 332, đơn `ORD-cc1eda87…`) ✅ |
| Lưu lại với `expected_stock_quantity: 9` | 200 ✅ |
| Ẩn danh mục của sản phẩm ACTIVE | Công khai 404, trang quản lý vẫn 200; mở lại danh mục ✅ |
| Xóa danh mục đang có sản phẩm / danh mục trống | 409 / 200 ✅ |
| Ngừng bán → khôi phục | Công khai 404 → ACTIVE 200 ✅ |

## Buổi 14 – Lọc đơn hàng (22/22)
| Kiểm tra | Kết quả |
|---|---|
| `q` = mã đơn / email customer02 / `%` | đúng 1 đơn / chỉ đơn của customer02 / 0 dòng (đã thoát ký tự LIKE) ✅ |
| `status=PENDING_CONFIRMATION&payment=UNPAID` | mọi dòng đúng cả hai điều kiện ✅ |
| **Lọc trước LIMIT:** cùng bộ lọc với `limit=1` | trả 1 đơn khớp, `has_next` đúng với số đơn khớp đếm bằng SQL ✅ |
| `to=2026-12-13` (hôm nay) | gồm đơn vừa tạo lúc 15:17 (tính đến hết ngày) ✅ |
| `to=2026-12-12` | loại đơn hôm nay ✅ |
| `from=2026-12-13` | gồm đơn hôm nay (từ 00:00:00) ✅ |
| `status=SHIPPED`, `payment=SUCCESS`, `from=2026-02-30`, `from` > `to`, `sort=id`, `status` lặp, `limit=51` | 400 cả 7 ca ✅ |
| Guest / Customer | 401 / 403 ✅ |
| **Hai người quản lý cùng lúc:** Manager xác nhận và Admin hủy cùng một đơn | 200 và 200 chạy lần lượt (xác nhận trước, hủy sau vì CONFIRMED vẫn được hủy); cuối cùng CANCELLED, kho 47 → 48 (hoàn đúng 1 lần), lịch sử 3 dòng ✅ |
| Hai request hủy cùng một đơn | cả hai 200, kho +1 đúng một lần ✅ |
| `collect-cod` gửi 2 lần cùng lúc | cả hai 200, bảng `payments` chỉ có 1 giao dịch ✅ |

## Buổi 15 – Quản trị người dùng (33/33)
| Kiểm tra | Kết quả |
|---|---|
| Guest / Manager / Customer gọi `/api/admin/users` | 401 / 403 / 403 ✅ |
| `role=CUSTOMER&status=ACTIVE&limit=5` | 5 dòng đúng điều kiện, `has_next = true`; phản hồi không có `password` ✅ |
| `q=reviewer0` | 9 tài khoản ✅ |
| Tạo Manager | 201, vai trò MANAGER, không có `password_hash`; gửi lại 409; gửi kèm `role` 400 ✅ |
| Chi tiết / id không tồn tại / id `abc` | 200 / 404 / 400 ✅ |
| **JWT cũ sau khóa/mở khóa** | token Manager 200 → khóa → token cũ 403, đăng nhập 403 → mở khóa → token cũ 200 ✅ |
| Đổi vai trò sang CUSTOMER | token cũ gọi `/management` bị 403 ngay ✅ |
| Gửi lại cùng giá trị / role sai / thêm trường lạ | 200 / 400 / 400 ✅ |
| Admin tự khóa / tự hạ vai trò | 409 / 409 ✅ |
| **Hai Admin khóa nhau cùng lúc** (5 vòng) | mỗi vòng đúng một request 200, request kia 403 (Admin đã bị khóa khi tới lượt); luôn còn 1 Admin ACTIVE ✅ |
| **Rollback:** chèn tạm `throw new Error("THU_ROLLBACK_BUOI_15")` sau lệnh UPDATE trong `adminUserService.change`, đổi role và status của customer02 | 500 "Lỗi hệ thống"; CSDL vẫn CUSTOMER/ACTIVE; `performance_schema.data_locks` = 0. Đã xóa dòng thử ✅ |

## Giao diện Buổi 13–15 (Chrome headless, backend thật)
27 trang/ca ở 1280px và 375px: tìm thấy nội dung mong đợi, **0 lỗi console, 0 phản hồi 5xx, không cuộn ngang**.

| Trang | Kết quả |
|---|---|
| `/manager` | 332 sản phẩm, 312 đang bán, 30 đang bán nhưng hết kho (tô đỏ), 11 danh mục (7 hiển thị) ✅ |
| `/manager/products?q=chanel` | 20 sản phẩm khớp; nhập "B13" vào form rồi Lọc → URL `?q=B13`, 2 dòng ✅ |
| `/manager/products/new`, `/manager/products/332/edit` | form 2 cột (1 cột ở 375px), bộ ảnh có Lên/Xuống/Bỏ, gợi ý "Lúc mở form: 48" ✅ |
| `/manager/categories` | bảng + sửa tại dòng + form thêm ✅ |
| `/manager/orders?status=COMPLETED`, `?status=XYZ` | bảng đơn / báo "Trạng thái đơn không hợp lệ" + nút Xóa bộ lọc ✅ |
| `/manager/orders/:id` (đơn COD đã thu) | nút "Chuyển sang: Hoàn tất", bảng snapshot, lịch sử 5 bước ✅ |
| `/admin`, `/admin/users?role=MANAGER`, `/admin/managers/new` | hiển thị đúng ✅ |
| `/admin/users/4` (chính mình) | "Đây là tài khoản của bạn", ô vai trò/trạng thái bị khóa ✅ |
| Customer mở `/manager/products`, `/admin/users` | "Không có quyền truy cập" ✅ |

Sau khi xem ảnh chụp đã sửa: chữ "Chưa có" tràn ô ảnh 48px; link quay lại dính sát tiêu đề trang chi tiết.

## Kiểm thử tự động
- `cd backend; npm test` – 46/46 (thêm 19 test cho Buổi 13–15).
- `cd frontend; npm test` – 7/7; `npm run build` – thành công.

## Chưa làm
- Chưa chạy collection Postman bằng Postman/newman. Các endpoint trong collection đã được kịch bản trên gọi thật.
- Chưa thử lỗi 503 (deadlock/timeout) của API quản trị.


## Buổi 12, 16 và thống kê Admin – chạy thật ngày 14/12/2026 (Chính)

Môi trường: **MariaDB 10.11** (không phải MySQL 8) với schema và seeder của dự án, backend + Vite dev, chạy bằng trình duyệt tự động. Cần chạy lại trên MySQL 8.0.16+ trước khi nộp.

| Luồng | Kết quả |
|---|---|
| Tìm "Chanel" → 20 sản phẩm; lọc theo danh mục → 71 sản phẩm | Đạt |
| Chi tiết → thêm 2 sản phẩm vào giỏ → Checkout COD (586.000 ₫ gồm phí ship 30.000 ₫) | Đạt, đơn mới `PENDING_CONFIRMATION` |
| Manager: xác nhận → chuẩn bị → giao → đã giao → ghi nhận COD → hoàn tất | Đạt, lịch sử trạng thái đủ 6 dòng |
| Customer: xem đơn, đánh giá sau mua, "Đánh giá của tôi" | Đạt, dòng đã đánh giá hiện "Đã đánh giá 5/5" |
| SIMULATED: tạo phiên → FAILED → phiên mới → SUCCESS | Đạt, đơn `PENDING_CONFIRMATION`/`PAID`, kho không trừ thêm |
| Hủy đơn COD: kho 15 → 18; hủy lần 2 | Đạt, hoàn kho đúng 1 lần |
| Customer khác xem đơn của người khác | 404 |
| `GET /api/admin/stats`: Admin 200, Customer 403, Guest 401 | Đạt |
| Trang `/admin` hiện doanh thu, đơn hôm nay, doanh thu 6 tháng, trạng thái, sản phẩm bán chạy | Đạt |

## Quản lý đơn, mã giảm giá, VAT (14/12/2026)

| Kiểm tra | Kết quả |
|---|---|
| `npm test` backend (kèm 9 test mã giảm giá) và frontend 12 test | Đạt |
| NOEL10/20/50: giảm trên tiền hàng trước VAT 8%, nhập thường/có khoảng trắng tự viết hoa | Đạt (vd. 4.960.000 − 496.000 → VAT 357.120 → tổng 4.851.120) |
| Mã sai/không tồn tại, sai định dạng | 409 / 400, giỏ hàng được giữ nguyên |
| Khách đã dùng mã (1 lần/khách): xem trước, đặt hàng, Manager áp lên đơn của khách đó | 409 "Bạn đã sử dụng mã … rồi"; khách khác vẫn dùng được; hủy đơn trả lại lượt |
| Manager sửa đơn: tăng/giảm số lượng, thêm sản phẩm khác, áp/gỡ mã, quá tồn kho, trùng sản phẩm, danh sách rỗng, đơn đã xử lý, Customer gọi | Đạt: kho điều chỉnh đúng, 400/409/403 đúng chỗ, có dòng lịch sử |
| Tạo/sửa/tạm ngưng mã giảm giá, trùng mã, ô "Không giới hạn" | Đạt |
| Đánh giá → nhấp đơn hàng → mở `/manager/orders/:id` | Đạt |
| Giao diện 375px: checkout, chi tiết đơn, tổng quan, đơn, đánh giá, mã giảm giá | Không tràn ngang |

| Hoàn đơn đã giao (Manager/Admin): COD đã thu → `REFUNDED`, kho +2, thanh toán `REFUNDED`; COD chưa thu → `CANCELLED`; đơn `COMPLETED` cũng hoàn được; gọi lại lần 2 không hoàn kho thêm | Đạt |
| Customer hủy đơn đã giao / gọi API quản lý | 409 / 403 |
| Đơn đang xử lý (`PROCESSING`) vẫn không hủy được bằng nút hoàn | 409 |

| Mã đơn mới 20 ký tự (`YP` + 6 ngẫu nhiên + HHmm + ddMMyyyy) | Đạt (test đơn vị + đơn thật `YPN6CDWW211414122026`) |
| Đơn online mô phỏng: tạo xong là `PAID` + `PROCESSING`, trang đơn hiện "Đặt hàng thành công" | Đạt |
| Đơn COD: Manager xác nhận → 403, Admin xác nhận → 200, các bước sau Manager làm được | Đạt |

Hạn chế: kiểm thử trên MariaDB 10.11, chưa chạy trên MySQL 8; thời gian hiệu lực mã tính theo giờ máy chủ Node (không dùng `NOW()` của CSDL) nên không lệch múi giờ.

Chưa kiểm tra: rollback bằng `THU_ROLLBACK`, token hết hạn.
