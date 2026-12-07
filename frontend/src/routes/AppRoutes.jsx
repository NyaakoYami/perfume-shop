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
import ReviewModeration from "../components/reviews/ReviewModeration";
import PageHeader from "../components/common/PageHeader";
import { GuestOnly, RequireAuth } from "./AuthGuards";
import PlaceholderPage from "../pages/PlaceholderPage";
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
        <Route index element={<PlaceholderPage title="Tổng quan quản lý"
          description="Nội dung tổng quan đang được cập nhật." />} />
        <Route path="orders/:id/payment" element={<SimulatedPaymentPage />} />
        <Route path="reviews" element={<><PageHeader title="Kiểm duyệt đánh giá" /><ReviewModeration /></>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Route>
    <Route element={<RequireAuth roles={["ADMIN"]} />}>
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<PlaceholderPage title="Tổng quan quản trị"
          description="Nội dung tổng quan đang được cập nhật." />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Route>
  </Routes>
);

export default AppRoutes;
