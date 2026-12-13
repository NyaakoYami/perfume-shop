# Kế hoạch dự án – Yami Perfume

- **Người viết:** Long
- **Ngày cập nhật:** 13/12/2026
- **Thành viên:** Chính, Long
- **Nguồn phân công:** file "Báo cáo tiến độ" (tab Phân công)

## 1. Sơ đồ các trang

Ba khung giao diện: `MainLayout` (cửa hàng), `ManagerLayout` (quản lý, Manager và Admin) và `AdminLayout` (chỉ Admin).
Route khai báo ở `frontend/src/routes/AppRoutes.jsx`, phân quyền ở `AuthGuards.jsx`.

```mermaid
flowchart LR
  subgraph Main["MainLayout - cửa hàng"]
    home["/ Trang chủ"] --> products["/products Danh sách"]
    products --> detail["/products/:id Chi tiết + đánh giá"]
    login["/login"]:::guest
    register["/register"]:::guest
    profile["/profile Hồ sơ"]:::auth
    cart["/cart Giỏ hàng"]:::customer --> checkout["/checkout"]:::customer
    checkout --> orders["/orders Đơn của tôi"]:::customer --> order["/orders/:id"]:::customer
    reviews["/reviews Đánh giá của tôi"]:::customer
    notfound["* Trang 404"]
  end
  subgraph Manager["ManagerLayout - Manager, Admin"]
    mdash["/manager Tổng quan catalog"] --> mprod["/manager/products"]
    mprod --> mnew["/manager/products/new"]
    mprod --> medit["/manager/products/:id/edit"]
    mdash --> mcat["/manager/categories"]
    mdash --> mord["/manager/orders"] --> mordd["/manager/orders/:id"] --> mpay["/manager/orders/:id/payment"]
    mdash --> mrev["/manager/reviews"]
  end
  subgraph Admin["AdminLayout - chỉ Admin"]
    adash["/admin Tổng quan"] --> ausers["/admin/users"] --> auser["/admin/users/:id"]
    adash --> anew["/admin/managers/new"]
    adash --> asettings["/admin/settings (Buổi 17, chưa làm)"]
  end
  adash -.-> mdash
  classDef guest fill:#eef,stroke:#88a
  classDef auth fill:#efe,stroke:#8a8
  classDef customer fill:#ffe,stroke:#aa8
```

Quy tắc chuyển hướng: chưa đăng nhập vào trang cần đăng nhập thì về `/login` và nhớ trang đang xem;
đã đăng nhập mà vào `/login`, `/register` thì Manager về `/manager`, Admin về `/admin`, Customer về trang cũ;
sai vai trò thì hiện "Không có quyền truy cập".

## 2. Phân công theo route

| Route | Thành phần | Nội dung | Phụ trách |
|---|---|---|---|
| `/*`, guard, layout, 404 | AppRoutes, AuthGuards, MainLayout, SiteHeader, SiteFooter, Sidebar, NotFoundPage | Buổi 08–09 | Chính |
| `/login`, `/register`, `/profile` | LoginPage, RegisterPage, AuthForm, ProfilePage | Buổi 09 | Chính |
| `/`, `/products`, `/products/:id` | HomePage, ProductsPage, ProductFilters, ProductDetailsPage… | Buổi 08, 10, 11 | Chính |
| `/cart`, `/checkout`, `/orders`, `/orders/:id` | CartPage, CheckoutPage, OrdersPage, OrderDetailsPage… | Buổi 11, 12, 16 | Chính |
| `/reviews` | ReviewsPage, ReviewEditor | Buổi 16 | Chính |
| `/manager` | ManagerLayout (Chính), **ManagerDashboard** | Buổi 08, 13 | Chính (layout), **Long (tổng quan)** |
| `/manager/products`, `/new`, `/:id/edit` | **ManagerProductsPage, ManagerProductEditor, Fields, ImageUpload** | Buổi 13 | **Long** |
| `/manager/categories` | **ManagerCategoriesPage** | Buổi 13 | **Long** |
| `/manager/orders`, `/manager/orders/:id` | **ManagerOrdersPage, ManagerOrderDetailsPage, ManagerOrderFilters, ManagerOrderActions** | Buổi 14 | **Long** |
| `/manager/orders/:id/payment` | SimulatedPaymentPage | Buổi 16 | Chính |
| `/manager/reviews` | ReviewModeration | Buổi 16 | Chính |
| `/admin` | AdminLayout (Chính), **AdminDashboard** | Buổi 08, 15 | Chính (layout), **Long (tổng quan)** |
| `/admin/users`, `/admin/users/:id`, `/admin/managers/new` | **AdminUsersPage, AdminUserDetailsPage, CreateManagerPage, AdminUserFilters, AdminUserActions**; backend `adminUser*`, mount `/api/admin` | Buổi 15 | **Long** |
| `/admin/settings` | ManageSettingsPage | Buổi 17 (chưa có tài liệu) | Chính |
| Không gắn route | Deploy + SPA fallback (Buổi 19); bảng chưa có API (addresses, coupons, notifications, audit_logs, system_settings, comments, review_images) | | Chính; Chính và Long |

## 3. Việc khác của Long

| Mục | Việc | Kết quả |
|---|---|---|
| 3.2, 4.2, 5.1, 6.2, 7.2 | Collection Postman Buổi 03–07 (xóa token trước khi export) | `docs/postman/yami-perfume.postman_collection.json` |
| 4.3 | Tài liệu CSDL và kế hoạch dự án | `docs/database-design.md`, file này |
| 13.1, 14.1, 15.1 | Kiểm thử Buổi 13–15 với MySQL thật | Xem `docs/test-results.md` |
| 13.2, 14.2, 15.2 | Build, ghi kết quả kiểm thử, cập nhật tài liệu API và Postman | `docs/api-documentation.md`, `docs/test-results.md` |
| 18 | Kiểm thử hệ thống | Chính và Long, chưa có tài liệu |

## 4. Quy trình làm việc

- Mỗi người làm trên nhánh `feature/<tên>-<buổi>` tách từ `main`, mở Pull Request để người còn lại xem trước khi gộp.
- Không commit `.env`, thư mục `backend/uploads/` và token trong collection Postman.
- Trước khi mở PR: `cd backend; npm test`, `cd frontend; npm test; npm run build`.
