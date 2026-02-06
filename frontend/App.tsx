import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import authService from './services/auth';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LoadingSpinner from './components/LoadingSpinner';

// Consumer Pages
import HomePage from '@/pages/consumer/HomePage';
import LoginPage from '@/pages/consumer/LoginPage';
import UserRegistrationPage from '@/pages/consumer/UserRegistrationPage';
import ShopPage from '@/pages/consumer/ShopPage';
import ProductDetailPage from '@/pages/consumer/ProductDetailPage';
import CartPage from '@/pages/consumer/CartPage';
import CheckoutPage from '@/pages/consumer/CheckoutPage';
import OrderHistoryPage from '@/pages/consumer/OrderHistoryPage';
import OrderDetailPage from '@/pages/consumer/OrderDetailPage';
import ProfilePage from '@/pages/consumer/ProfilePage';
import AddressPage from '@/pages/consumer/AddressPage';
import SupportPage from '@/pages/consumer/SupportPage';
import AboutPage from '@/pages/consumer/AboutPage';
import ContactPage from '@/pages/consumer/ContactPage';
import PrivacyPolicyPage from '@/pages/consumer/PrivacyPolicyPage';
import TermsConditionsPage from '@/pages/consumer/TermsConditionsPage';

// Admin Pages
import AdminLoginPage from '@/pages/admin/AdminLoginPage';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import CategoryManagement from '@/pages/admin/CategoryManagement';
import ProductManagement from '@/pages/admin/ProductManagement';
import ProductEdit from '@/pages/admin/ProductEdit';
import CouponManagement from '@/pages/admin/CouponManagement';
import OrderManagement from '@/pages/admin/OrderManagement';
import BannerManagement from '@/pages/admin/BannerManagement';
import ShippingTaxesSettings from '@/pages/admin/ShippingTaxesSettings';
import PaymentsShippingManagement from '@/pages/admin/PaymentsShippingManagement';

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Initial Auth Check
  useEffect(() => {
    const checkAuth = async () => {
      setLoading(true);
      const currentUser = authService.getCurrentUser();
      setUser(currentUser);
      setLoading(false);
    };
    checkAuth();

    // Listen for manual auth events if needed
    const handleAuthChange = () => {
      setUser(authService.getCurrentUser());
    };
    window.addEventListener('storage', handleAuthChange);
    return () => window.removeEventListener('storage', handleAuthChange);
  }, []);

  const isAdmin = user?.role === 'admin';

  if (loading) return <LoadingSpinner />;

  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        {!window.location.hash.includes('/admin') && <Navbar user={user} />}
        <main className="flex-grow">
          <Routes>
            {/* Consumer Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage onAuth={setUser} />} />
            <Route path="/register" element={<UserRegistrationPage onAuth={setUser} />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/product/:productId" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={user ? <CheckoutPage user={user} /> : <Navigate to="/login" />} />
            <Route path="/orders" element={user ? <OrderHistoryPage user={user} /> : <Navigate to="/login" />} />
            <Route path="/orders/:orderId" element={user ? <OrderDetailPage /> : <Navigate to="/login" />} />
            <Route path="/profile" element={user ? <ProfilePage user={user} /> : <Navigate to="/login" />} />
            <Route path="/addresses" element={user ? <AddressPage user={user} /> : <Navigate to="/login" />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-conditions" element={<TermsConditionsPage />} />

            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLoginPage onAuth={setUser} />} />
            <Route path="/admin" element={isAdmin ? <Navigate to="/admin/dashboard" /> : <Navigate to="/admin/login" />} />
            <Route path="/admin/dashboard" element={isAdmin ? <AdminDashboard /> : <Navigate to="/admin/login" />} />
            <Route path="/admin/categories" element={isAdmin ? <CategoryManagement /> : <Navigate to="/admin/login" />} />
            <Route path="/admin/products" element={isAdmin ? <ProductManagement /> : <Navigate to="/admin/login" />} />
            <Route path="/admin/products/:productId" element={isAdmin ? <ProductEdit /> : <Navigate to="/admin/login" />} />
            <Route path="/admin/coupons" element={isAdmin ? <CouponManagement /> : <Navigate to="/admin/login" />} />
            <Route path="/admin/orders" element={isAdmin ? <OrderManagement /> : <Navigate to="/admin/login" />} />
            <Route path="/admin/banners" element={isAdmin ? <BannerManagement /> : <Navigate to="/admin/login" />} />
            <Route path="/admin/payments-shipping" element={isAdmin ? <PaymentsShippingManagement /> : <Navigate to="/admin/login" />} />
            <Route path="/admin/settings" element={isAdmin ? <ShippingTaxesSettings /> : <Navigate to="/admin/login" />} />
            <Route path="/admin/*" element={<Navigate to="/admin/dashboard" />} />
          </Routes>
        </main>
        {!window.location.hash.includes('/admin') && <Footer />}
      </div>
    </Router>
  );
};

export default App;
