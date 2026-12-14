import { Route, Routes } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import ManagerLayout from "../layouts/ManagerLayout";
import AdminLayout from "../layouts/AdminLayout";
import HomePage from "../pages/HomePage";
import ProductsPage from "../pages/ProductsPage";
import ProductDetailsPage from "../pages/ProductDetailsPage";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import ProfilePage from "../pages/ProfilePage";
import CartPage from "../pages/CartPage";
import CheckoutPage from "../pages/CheckoutPage";
import OrdersPage from "../pages/OrdersPage";
import OrderDetailsPage from "../pages/OrderDetailsPage";
import ReviewsPage from "../pages/ReviewsPage";
import SimulatedPaymentPage from "../pages/manager/SimulatedPaymentPage";
import ManagerDashboard from "../pages/manager/ManagerDashboard";
import ManagerProductsPage from "../pages/manager/ManagerProductsPage";
import ManagerProductEditor from "../pages/manager/ManagerProductEditor";
import ManagerCategoriesPage from "../pages/manager/ManagerCategoriesPage";
import ManagerCouponsPage from "../pages/manager/ManagerCouponsPage";
import ManagerOrdersPage from "../pages/manager/ManagerOrdersPage";
import ManagerOrderDetailsPage from "../pages/manager/ManagerOrderDetailsPage";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminUsersPage from "../pages/admin/AdminUsersPage";
import AdminUserDetailsPage from "../pages/admin/AdminUserDetailsPage";
import CreateManagerPage from "../pages/admin/CreateManagerPage";
import ReviewModeration from "../components/reviews/ReviewModeration";
import PageHeader from "../components/common/PageHeader";
import { GuestOnly, RequireAuth } from "./AuthGuards";
import NotFoundPage from "../pages/NotFoundPage";

const AppRoutes = () => (
  <Routes>
    <Route element={<MainLayout />}>
      <Route index element={<HomePage />} />
      <Route path="products" element={<ProductsPage />} />
      <Route path="products/:id" element={<ProductDetailsPage />} />
      <Route element={<GuestOnly />}>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      <Route element={<RequireAuth roles={["CUSTOMER"]} />}>
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:id" element={<OrderDetailsPage />} />
        <Route path="reviews" element={<ReviewsPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Route>
    <Route element={<RequireAuth roles={["MANAGER", "ADMIN"]} />}>
      <Route path="manager" element={<ManagerLayout />}>
        <Route index element={<ManagerDashboard />} />
        <Route path="products" element={<ManagerProductsPage />} />
        <Route path="products/new" element={<ManagerProductEditor />} />
        <Route path="products/:id/edit" element={<ManagerProductEditor />} />
        <Route path="categories" element={<ManagerCategoriesPage />} />
        <Route path="orders" element={<ManagerOrdersPage />} />
        <Route path="coupons" element={<ManagerCouponsPage />} />
        <Route path="orders/:id" element={<ManagerOrderDetailsPage />} />
        <Route path="orders/:id/payment" element={<SimulatedPaymentPage />} />
        <Route path="reviews" element={<><PageHeader title="Kiểm duyệt đánh giá" /><ReviewModeration /></>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Route>
    <Route element={<RequireAuth roles={["ADMIN"]} />}>
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="users/:id" element={<AdminUserDetailsPage />} />
        <Route path="managers/new" element={<CreateManagerPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Route>
  </Routes>
);

export default AppRoutes;
