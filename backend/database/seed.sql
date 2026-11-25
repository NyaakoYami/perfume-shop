-- Vai trò nền. Tài khoản mẫu được tạo bằng `npm run seed` (Buổi 03) để băm mật khẩu bằng bcrypt.
-- FROM DUAL cho phép dùng WHERE NOT EXISTS mà không cần bảng nguồn (MySQL 8.0.16+).
USE ecommerce_db;

INSERT INTO roles (name, description)
SELECT 'CUSTOMER', 'Khách hàng' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'CUSTOMER');
INSERT INTO roles (name, description)
SELECT 'MANAGER', 'Nhân viên quản lý' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'MANAGER');
INSERT INTO roles (name, description)
SELECT 'ADMIN', 'Quản trị viên' FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'ADMIN');
