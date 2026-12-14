# Thiết kế cơ sở dữ liệu – Yami Perfume

- **Người viết:** Long
- **Ngày cập nhật:** 13/12/2026
- **Nguồn:** `backend/database/schema.sql` (phần SQL bên dưới được sinh tự động từ file này, không chép tay)
- **CSDL:** `ecommerce_db`, MySQL 8.0.16+, InnoDB, `utf8mb4_unicode_ci`

## 1. Cách tạo

```powershell
mysql -u root --default-character-set=utf8mb4 < backend/database/schema.sql
```

Kiểm tra sau khi tạo:

```sql
USE ecommerce_db;
SHOW TABLES;            -- 23 dòng
SHOW CREATE TABLE products;  -- xem khóa, ràng buộc của một bảng
SELECT TABLE_NAME, ENGINE, TABLE_COLLATION FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'ecommerce_db';
```

Quy ước chung: khóa chính `id INT AUTO_INCREMENT`; tiền là `DECIMAL(15,2)` (không dùng FLOAT);
trạng thái dùng `ENUM` hoặc `CHECK`; mọi khóa ngoại khai báo rõ nên xóa bản ghi đang được tham chiếu sẽ bị từ chối (API trả 409).

## 2. Danh sách 23 bảng

| # | Bảng | Nhóm | Mục đích | Dùng ở |
|---|---|---|---|---|
| 1 | `roles` | 2.1 Người dùng và địa chỉ | Vai trò: CUSTOMER, MANAGER, ADMIN. | Buổi 03 (seed); Buổi 15 đổi vai trò, khóa chung dòng ADMIN khi phân quyền |
| 2 | `users` | 2.1 Người dùng và địa chỉ | Tài khoản; mật khẩu lưu `password_hash` (bcrypt), trạng thái ACTIVE/LOCKED/DISABLED. | Buổi 03, 09, 15 |
| 3 | `addresses` | 2.1 Người dùng và địa chỉ | Sổ địa chỉ của khách. | Chưa có API |
| 4 | `categories` | 2.2 Danh mục và sản phẩm | Danh mục sản phẩm, có thể lồng (`parent_id`), ACTIVE/INACTIVE. | Buổi 04, 13 |
| 5 | `brands` | 2.2 Danh mục và sản phẩm | Thương hiệu nước hoa. | Buổi 05 |
| 6 | `products` | 2.2 Danh mục và sản phẩm | Sản phẩm: giá gốc/giá bán DECIMAL(15,2), tồn kho, ảnh đại diện, trạng thái. | Buổi 04, 05, 13 |
| 7 | `product_images` | 2.2 Danh mục và sản phẩm | Bộ ảnh của sản phẩm; ảnh đầu (`is_primary`) là ảnh chính. | Buổi 04, 13 (ảnh tải lên lưu WebP) |
| 8 | `carts` | 2.3 Giỏ hàng | Mỗi khách một giỏ hàng. | Buổi 06 |
| 9 | `cart_items` | 2.3 Giỏ hàng | Dòng trong giỏ; một sản phẩm chỉ một dòng mỗi giỏ. | Buổi 06, 11 |
| 10 | `shipping_methods` | 2.4 Dữ liệu nền cho đặt hàng | Phương thức vận chuyển và phí cơ bản. | Buổi 06 |
| 11 | `payment_methods` | 2.4 Dữ liệu nền cho đặt hàng | Phương thức thanh toán: COD, SIMULATED. | Buổi 06, 07 |
| 12 | `coupons` | 2.4 Dữ liệu nền cho đặt hàng | Mã giảm giá. | Chưa có API |
| 13 | `orders` | 2.5 Đơn hàng và thanh toán | Đơn hàng: người nhận, tiền (tạm tính, giảm giá, VAT 8% `vat_amount`, phí ship, tổng), trạng thái đơn và thanh toán. Đơn cũ trước khi có VAT giữ `vat_amount = 0`. | Buổi 06, 07, 12, 14 |
| 14 | `order_items` | 2.5 Đơn hàng và thanh toán | Snapshot sản phẩm lúc đặt (tên, đơn giá) để giá sau này đổi không ảnh hưởng đơn cũ. | Buổi 06 |
| 15 | `order_status_histories` | 2.5 Đơn hàng và thanh toán | Lịch sử chuyển trạng thái đơn, ai đổi và ghi chú. | Buổi 07, 14 |
| 16 | `payments` | 2.5 Đơn hàng và thanh toán | Giao dịch thanh toán (COD đã thu, phiên SIMULATED). | Buổi 07, 16 |
| 17 | `reviews` | 2.6 Đánh giá và bình luận | Đánh giá gắn với một dòng đơn COMPLETED; VISIBLE/HIDDEN. | Buổi 07, 16 |
| 18 | `review_images` | 2.6 Đánh giá và bình luận | Ảnh kèm đánh giá. | Chưa có API |
| 19 | `comments` | 2.6 Đánh giá và bình luận | Bình luận sản phẩm. | Chưa có API |
| 20 | `coupon_usages` | 2.7 Khuyến mãi và hệ thống | Lần dùng mã giảm giá theo đơn. | Chưa có API |
| 21 | `notifications` | 2.7 Khuyến mãi và hệ thống | Thông báo cho người dùng. | Chưa có API |
| 22 | `audit_logs` | 2.7 Khuyến mãi và hệ thống | Nhật ký thao tác quản trị. | Chưa có API |
| 23 | `system_settings` | 2.7 Khuyến mãi và hệ thống | Cấu hình chung dạng khóa/giá trị. | Dự kiến Buổi 17 |

## 3. Quan hệ chính

```mermaid
erDiagram
  roles ||--o{ users : "role_id"
  users ||--o| carts : "user_id"
  carts ||--o{ cart_items : "cart_id"
  categories ||--o{ products : "category_id"
  brands |o--o{ products : "brand_id"
  products ||--o{ product_images : "product_id"
  users ||--o{ orders : "user_id"
  orders ||--|{ order_items : "order_id"
  products ||--o{ order_items : "product_id"
  orders ||--o{ order_status_histories : "order_id"
  orders ||--o{ payments : "order_id"
  payment_methods ||--o{ orders : "payment_method_id"
  shipping_methods |o--o{ orders : "shipping_method_id"
  order_items ||--o| reviews : "order_item_id"
```

## 4. Câu lệnh tạo từng bảng

### roles

Vai trò: CUSTOMER, MANAGER, ADMIN.

```sql
CREATE TABLE IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  description VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```

### users

Tài khoản; mật khẩu lưu `password_hash` (bcrypt), trạng thái ACTIVE/LOCKED/DISABLED.

Khóa ngoại: `role_id` → `roles.id`.

```sql
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role_id INT NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(20) NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  avatar VARCHAR(500) NULL,
  status ENUM('ACTIVE', 'LOCKED', 'DISABLED') NOT NULL DEFAULT 'ACTIVE',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB;
```

### addresses

Sổ địa chỉ của khách.

Khóa ngoại: `user_id` → `users.id`.

```sql
CREATE TABLE IF NOT EXISTS addresses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  recipient_name VARCHAR(100) NOT NULL,
  recipient_phone VARCHAR(20) NOT NULL,
  province VARCHAR(100) NOT NULL,
  district VARCHAR(100) NULL,
  ward VARCHAR(100) NOT NULL,
  street_address VARCHAR(255) NOT NULL,
  note TEXT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;
```

### categories

Danh mục sản phẩm, có thể lồng (`parent_id`), ACTIVE/INACTIVE.

Khóa ngoại: `parent_id` → `categories.id`.

```sql
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  parent_id INT NULL,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(150) NULL UNIQUE,
  description TEXT NULL,
  image_url VARCHAR(500) NULL,
  status ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  display_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (parent_id) REFERENCES categories(id)
) ENGINE=InnoDB;
```

### brands

Thương hiệu nước hoa.

```sql
CREATE TABLE IF NOT EXISTS brands (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT NULL,
  logo_url VARCHAR(500) NULL,
  status ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE'
) ENGINE=InnoDB;
```

### products

Sản phẩm: giá gốc/giá bán DECIMAL(15,2), tồn kho, ảnh đại diện, trạng thái.

Khóa ngoại: `category_id` → `categories.id`, `brand_id` → `brands.id`.

```sql
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  brand_id INT NULL,
  sku VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NULL UNIQUE,
  short_description VARCHAR(500) NULL,
  description TEXT NULL,
  original_price DECIMAL(15,2) NOT NULL,
  sale_price DECIMAL(15,2) NOT NULL,
  stock_quantity INT NOT NULL DEFAULT 0,
  thumbnail VARCHAR(500) NULL,
  status ENUM('ACTIVE', 'INACTIVE', 'DISCONTINUED') NOT NULL DEFAULT 'ACTIVE',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id),
  FOREIGN KEY (brand_id) REFERENCES brands(id),
  CONSTRAINT chk_products_1 CHECK (original_price >= 0),
  CONSTRAINT chk_products_2 CHECK (sale_price >= 0),
  CONSTRAINT chk_products_3 CHECK (stock_quantity >= 0)
) ENGINE=InnoDB;
```

### product_images

Bộ ảnh của sản phẩm; ảnh đầu (`is_primary`) là ảnh chính.

Khóa ngoại: `product_id` → `products.id`.

```sql
CREATE TABLE IF NOT EXISTS product_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INT NOT NULL DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;
```

### carts

Mỗi khách một giỏ hàng.

Khóa ngoại: `user_id` → `users.id`.

```sql
CREATE TABLE IF NOT EXISTS carts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;
```

### cart_items

Dòng trong giỏ; một sản phẩm chỉ một dòng mỗi giỏ.

Khóa ngoại: `cart_id` → `carts.id`, `product_id` → `products.id`.

```sql
CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cart_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_cart_item (cart_id, product_id),
  FOREIGN KEY (cart_id) REFERENCES carts(id),
  FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT chk_cart_items_1 CHECK (quantity > 0)
) ENGINE=InnoDB;
```

### shipping_methods

Phương thức vận chuyển và phí cơ bản.

```sql
CREATE TABLE IF NOT EXISTS shipping_methods (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT NULL,
  base_fee DECIMAL(15,2) NOT NULL,
  estimated_days INT NULL,
  status ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  CONSTRAINT chk_shipping_methods_1 CHECK (base_fee >= 0)
) ENGINE=InnoDB;
```

### payment_methods

Phương thức thanh toán: COD, SIMULATED.

```sql
CREATE TABLE IF NOT EXISTS payment_methods (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  description TEXT NULL,
  status ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE'
) ENGINE=InnoDB;
```

### coupons

Mã giảm giá.

```sql
CREATE TABLE IF NOT EXISTS coupons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  description TEXT NULL,
  discount_type ENUM('PERCENT', 'FIXED') NOT NULL DEFAULT 'PERCENT',
  discount_value DECIMAL(15,2) NOT NULL,
  max_discount DECIMAL(15,2) NULL,
  min_order_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  usage_limit INT NULL,
  initial_usage_limit INT NULL,
  usage_per_user INT NOT NULL DEFAULT 1,
  start_date DATETIME NOT NULL,
  end_date DATETIME NOT NULL,
  status ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  CONSTRAINT chk_coupons_1 CHECK (discount_value >= 0),
  CONSTRAINT chk_coupons_2 CHECK (min_order_amount >= 0),
  CONSTRAINT chk_coupons_3 CHECK (max_discount IS NULL OR max_discount >= 0),
  CONSTRAINT chk_coupons_4 CHECK (end_date >= start_date)
) ENGINE=InnoDB;
```

### orders

Đơn hàng: người nhận, tiền (tạm tính, phí ship, tổng), trạng thái đơn và thanh toán.

Khóa ngoại: `user_id` → `users.id`, `shipping_method_id` → `shipping_methods.id`, `coupon_id` → `coupons.id`, `payment_method_id` → `payment_methods.id`.

```sql
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_code VARCHAR(50) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  recipient_name VARCHAR(100) NOT NULL,
  recipient_phone VARCHAR(20) NOT NULL,
  shipping_address TEXT NOT NULL,
  shipping_method_id INT NULL,
  coupon_id INT NULL,
  subtotal DECIMAL(15,2) NOT NULL,
  shipping_fee DECIMAL(15,2) NOT NULL DEFAULT 0,
  discount_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  vat_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
  total_amount DECIMAL(15,2) NOT NULL,
  payment_method_id INT NOT NULL,
  payment_status ENUM('UNPAID', 'PAID', 'FAILED', 'REFUNDED') NOT NULL DEFAULT 'UNPAID',
  order_status VARCHAR(30) NOT NULL,
  note TEXT NULL,
  internal_note TEXT NULL,
  cancel_reason TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (shipping_method_id) REFERENCES shipping_methods(id),
  FOREIGN KEY (coupon_id) REFERENCES coupons(id),
  FOREIGN KEY (payment_method_id) REFERENCES payment_methods(id),
  CONSTRAINT chk_orders_1 CHECK (subtotal >= 0),
  CONSTRAINT chk_orders_2 CHECK (shipping_fee >= 0),
  CONSTRAINT chk_orders_3 CHECK (discount_amount >= 0),
  CONSTRAINT chk_orders_4 CHECK (total_amount >= 0),
  CONSTRAINT chk_orders_5 CHECK (order_status IN ('PENDING_PAYMENT', 'PENDING_CONFIRMATION',
    'CONFIRMED', 'PROCESSING', 'SHIPPING', 'DELIVERED', 'COMPLETED', 'CANCELLED',
    'DELIVERY_FAILED', 'REFUND_REQUESTED', 'REFUNDED'))
) ENGINE=InnoDB;
```

### order_items

Snapshot sản phẩm lúc đặt (tên, đơn giá) để giá sau này đổi không ảnh hưởng đơn cũ.

Khóa ngoại: `order_id` → `orders.id`, `product_id` → `products.id`.

```sql
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  unit_price DECIMAL(15,2) NOT NULL,
  quantity INT NOT NULL,
  total_price DECIMAL(15,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT chk_order_items_1 CHECK (unit_price >= 0),
  CONSTRAINT chk_order_items_2 CHECK (quantity > 0),
  CONSTRAINT chk_order_items_3 CHECK (total_price >= 0)
) ENGINE=InnoDB;
```

### order_status_histories

Lịch sử chuyển trạng thái đơn, ai đổi và ghi chú.

Khóa ngoại: `order_id` → `orders.id`, `changed_by` → `users.id`.

```sql
CREATE TABLE IF NOT EXISTS order_status_histories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  old_status VARCHAR(30) NULL,
  new_status VARCHAR(30) NOT NULL,
  changed_by INT NULL,
  note TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (changed_by) REFERENCES users(id)
) ENGINE=InnoDB;
```

### payments

Giao dịch thanh toán (COD đã thu, phiên SIMULATED).

Khóa ngoại: `order_id` → `orders.id`, `payment_method_id` → `payment_methods.id`.

```sql
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  payment_method_id INT NOT NULL,
  transaction_code VARCHAR(255) NULL UNIQUE,
  amount DECIMAL(15,2) NOT NULL,
  status ENUM('PENDING', 'SUCCESS', 'FAILED', 'CANCELLED', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
  gateway_response JSON NULL,
  paid_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (payment_method_id) REFERENCES payment_methods(id),
  CONSTRAINT chk_payments_1 CHECK (amount >= 0)
) ENGINE=InnoDB;
```

### reviews

Đánh giá gắn với một dòng đơn COMPLETED; VISIBLE/HIDDEN.

Khóa ngoại: `user_id` → `users.id`, `product_id` → `products.id`, `order_item_id` → `order_items.id`.

```sql
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  order_item_id INT NOT NULL UNIQUE,
  rating TINYINT NOT NULL,
  title VARCHAR(255) NULL,
  content TEXT NULL,
  status ENUM('VISIBLE', 'HIDDEN') NOT NULL DEFAULT 'VISIBLE',
  moderation_reason TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (order_item_id) REFERENCES order_items(id),
  CONSTRAINT chk_reviews_1 CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB;
```

### review_images

Ảnh kèm đánh giá.

Khóa ngoại: `review_id` → `reviews.id`.

```sql
CREATE TABLE IF NOT EXISTS review_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  review_id INT NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (review_id) REFERENCES reviews(id)
) ENGINE=InnoDB;
```

### comments

Bình luận sản phẩm.

Khóa ngoại: `review_id` → `reviews.id`, `user_id` → `users.id`, `parent_id` → `comments.id`.

```sql
CREATE TABLE IF NOT EXISTS comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  review_id INT NOT NULL,
  user_id INT NOT NULL,
  parent_id INT NULL,
  content TEXT NOT NULL,
  status ENUM('VISIBLE', 'HIDDEN') NOT NULL DEFAULT 'VISIBLE',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (review_id) REFERENCES reviews(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (parent_id) REFERENCES comments(id)
) ENGINE=InnoDB;
```

### coupon_usages

Lần dùng mã giảm giá theo đơn.

Khóa ngoại: `coupon_id` → `coupons.id`, `user_id` → `users.id`, `order_id` → `orders.id`.

```sql
CREATE TABLE IF NOT EXISTS coupon_usages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  coupon_id INT NOT NULL,
  user_id INT NOT NULL,
  order_id INT NOT NULL UNIQUE,
  discount_amount DECIMAL(15,2) NOT NULL,
  used_at DATETIME NOT NULL,
  FOREIGN KEY (coupon_id) REFERENCES coupons(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (order_id) REFERENCES orders(id),
  CONSTRAINT chk_coupon_usages_1 CHECK (discount_amount >= 0)
) ENGINE=InnoDB;
```

### notifications

Thông báo cho người dùng.

Khóa ngoại: `user_id` → `users.id`.

```sql
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL,
  reference_id INT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;
```

### audit_logs

Nhật ký thao tác quản trị.

Khóa ngoại: `user_id` → `users.id`.

```sql
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id INT NULL,
  old_values JSON NULL,
  new_values JSON NULL,
  ip_address VARCHAR(45) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;
```

### system_settings

Cấu hình chung dạng khóa/giá trị.

```sql
CREATE TABLE IF NOT EXISTS system_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) NOT NULL UNIQUE,
  setting_value TEXT NULL,
  description VARCHAR(255) NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
```
