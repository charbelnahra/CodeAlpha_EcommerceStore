import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";

import Layout from "./components/layout";
import ProtectedRoute from "./components/protectedRoute";
import AdminLayout from "./components/admin/adminLayout";

// Customer pages
const Account = lazy(() => import("./pages/account"));
const Home = lazy(() => import("./pages/home"));
const Login = lazy(() => import("./pages/login"));
const Register = lazy(() => import("./pages/register"));
const About = lazy(() => import("./pages/about"));
const PrivacyPolicy = lazy(() => import("./pages/privacyPolicy"));
const Products = lazy(() => import("./pages/products"));
const ProductDetails = lazy(() => import("./pages/productDetails"));
const Cart = lazy(() => import("./pages/cart"));
const Checkout = lazy(() => import("./pages/checkout"));
const OrderConfirmation = lazy(() => import("./pages/orderConfirmation"));
const Wishlist = lazy(() => import("./pages/wishlist"));
const ForgotPassword = lazy(() => import("./pages/forgotPassword"));
const BestSellers = lazy(() => import("./pages/bestSellers"));

// Admin pages
const AdminDashboard = lazy(() => import("./pages/admin/adminDashboard"));
const AdminProducts = lazy(() => import("./pages/admin/adminProducts"));
const AdminOrders = lazy(() => import("./pages/admin/adminOrders"));
const AdminCategories = lazy(() => import("./pages/admin/adminCategories"));
const AdminUsers = lazy(() => import("./pages/admin/adminUsers"));
const AdminPayments = lazy(() => import("./pages/admin/adminPayments"));
const AdminShipping = lazy(() => import("./pages/admin/adminShipping"));
const AdminCoupons = lazy(() => import("./pages/admin/adminCoupons"));
const AdminReviews = lazy(() => import("./pages/admin/adminReviews"));

function PageLoader() {
  return (
    <div className="flex min-h-[400px] items-center justify-center">
      <div className="text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#EAE6DD] border-t-[#A17A3E]" />
        <p className="mt-3 text-sm text-gray-500">Loading page...</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Customer website */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="about" element={<About />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="products" element={<Products />} />
          <Route path="products/:id" element={<ProductDetails />} />
          <Route path="best-sellers" element={<BestSellers />} />

          <Route element={<ProtectedRoute />}>
            <Route path="account" element={<Account />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="order-confirmation" element={<OrderConfirmation />} />
            <Route path="wishlist" element={<Wishlist />} />
          </Route>
        </Route>

        {/* Admin dashboard */}
        <Route element={<ProtectedRoute adminOnly />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="shipping" element={<AdminShipping />} />
            <Route path="coupons" element={<AdminCoupons />} />
          </Route>
        </Route>

        <Route path="*" element={<p>Page not found.</p>} />
      </Routes>
    </Suspense>
  );
}
