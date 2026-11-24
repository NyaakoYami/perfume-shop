# Kết quả kiểm thử

- **Người thực hiện:** Chính
- **Ngày:** 25/11/2026
- **Môi trường:** Windows 10, Node.js 24, XAMPP – MariaDB 10.11.19 (cổng 3306, `root` không mật khẩu, REPEATABLE-READ), Brave

> Ghi chú: tài liệu yêu cầu MySQL 8.0.16+. Nhóm thống nhất dùng MariaDB đi kèm XAMPP; toàn bộ kiểm thử dưới đây chạy trên MariaDB 10.11 và đều đạt.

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
