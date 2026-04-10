import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import SnackbarCenter from './components/ui/SnackbarCenter';
import { MessagingProvider } from './contexts/MessagingContext';
import { useSelector } from 'react-redux';
import { drawerWidth } from './components/layout/Sidebar';

// Layout Components
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import Footer from './components/layout/Footer';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import SellerRegistrationPage from './pages/auth/SellerRegistrationPage';
import ProductListPage from './pages/products/ProductListPage';
import ProductDetailPage from './pages/products/ProductDetailPage';
import CartPage from './pages/cart/CartPage';
import CheckoutPage from './pages/checkout/CheckoutPage';
import OrderHistoryPage from './pages/orders/OrderHistoryPage';
import OrderConfirmationPage from './pages/orders/OrderConfirmationPage';
import ProfilePage from './pages/profile/ProfilePage';
import WishlistPage from './pages/products/WishlistPage';
import SellerDashboardPage from './pages/seller/SellerDashboardPage';
import SellerInventoryPage from './pages/seller/SellerInventoryPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import SellerOrdersPage from './pages/seller/SellerOrdersPage';
import SellerReturnsPage from './pages/seller/SellerReturnsPage';
import SellerAnalyticsPage from './pages/seller/SellerAnalyticsPage';
import SellerPaymentsPage from './pages/seller/SellerPaymentsPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminDiscountsPage from './pages/admin/AdminDiscountsPage';
import AdminCouponsPage from './pages/admin/AdminCouponsPage';
import PendingSellersPage from './pages/admin/PendingSellersPage';
import BuyerMessagingPage from './pages/messaging/BuyerMessagingPage';
import SellerMessagingPage from './pages/messaging/SellerMessagingPage';
import NotFoundPage from './pages/NotFoundPage';

// Protected Route Component
import ProtectedRoute from './components/auth/ProtectedRoute';
import MotionFade from './components/ui/MotionFade';

// MUI Theme
const theme = createTheme({
  palette: {
    primary: { main: '#fc8019' },
    secondary: { main: '#ff6b35' },
    background: {
      default: '#ffffff',
      paper: '#fafafa',
    },
  },
  shape: {
    borderRadius: 3,
  },
  typography: {
    fontFamily: 'Inter, "Segoe UI", Roboto, Arial, sans-serif',
    h1: { fontWeight: 800 },
    h2: { fontWeight: 800 },
    h3: { fontWeight: 800 },
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 3,
          textTransform: 'none',
          fontWeight: 600,
          minHeight: 40,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 5,
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.06)',
          border: '1px solid #eee',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 5,
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          color: '#111827',
          borderBottom: '1px solid #e5e7eb',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1200,
        },
      },
    },
    MuiToolbar: {
      styleOverrides: {
        root: { minHeight: 64 },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        '::-webkit-scrollbar': {
          display: 'none',
        },
        '*': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
        },
        'html, body': {
          overflow: 'auto',
        },
      },
    },
  },
});

// Main App Content Component
function AppContent() {
  const { sidebarOpen } = useSelector((state) => state.ui || { sidebarOpen: false });
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Only show Navbar on pages other than home */}
      {!isHomePage && <Navbar />}
      <div className="flex flex-1 overflow-x-hidden" style={{ marginTop: !isHomePage ? '64px' : '0' }}>
        <Sidebar />
        <main
          className="flex-1 p-0"
          style={{
            marginLeft: sidebarOpen ? drawerWidth : 0,
            transition: 'margin-left 300ms ease',
            width: '100%',
            minWidth: 0,
            overflowX: 'hidden',
            margin: 0,
            padding: isHomePage ? '0' : '0 24px',
          }}
        >
          <MotionFade>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/register/seller" element={<SellerRegistrationPage />} />
              <Route path="/products" element={<ProductListPage />} />
              <Route path="/products/:id" element={<ProductDetailPage />} />
              
              {/* Protected Routes - Buyer */}
              <Route path="/cart" element={
                <ProtectedRoute allowedRoles={['BUYER']}>
                  <CartPage />
                </ProtectedRoute>
              } />
              <Route path="/orders/confirmation/:id" element={
                <ProtectedRoute allowedRoles={['BUYER']}>
                  <OrderConfirmationPage />
                </ProtectedRoute>
              } />
              <Route path="/checkout" element={
                <ProtectedRoute allowedRoles={['BUYER']}>
                  <CheckoutPage />
                </ProtectedRoute>
              } />
              <Route path="/orders" element={
                <ProtectedRoute allowedRoles={['BUYER']}>
                  <OrderHistoryPage />
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute allowedRoles={['BUYER', 'SELLER', 'ADMIN']}>
                  <ProfilePage />
                </ProtectedRoute>
              } />
              <Route path="/wishlist" element={
                <ProtectedRoute allowedRoles={['BUYER']}>
                  <WishlistPage />
                </ProtectedRoute>
              } />
              <Route path="/messages" element={
                <ProtectedRoute allowedRoles={['BUYER']}>
                  <BuyerMessagingPage />
                </ProtectedRoute>
              } />
              
              {/* Protected Routes - Seller */}
              <Route path="/seller/dashboard" element={
                <ProtectedRoute allowedRoles={['SELLER']}>
                  <SellerDashboardPage />
                </ProtectedRoute>
              } />
              <Route path="/seller/inventory" element={
                <ProtectedRoute allowedRoles={['SELLER']}>
                  <SellerInventoryPage />
                </ProtectedRoute>
              } />
              <Route path="/seller/orders" element={
                <ProtectedRoute allowedRoles={['SELLER']}>
                  <SellerOrdersPage />
                </ProtectedRoute>
              } />
              <Route path="/seller/returns" element={
                <ProtectedRoute allowedRoles={['SELLER']}>
                  <SellerReturnsPage />
                </ProtectedRoute>
              } />
              <Route path="/seller/analytics" element={
                <ProtectedRoute allowedRoles={['SELLER']}>
                  <SellerAnalyticsPage />
                </ProtectedRoute>
              } />
              <Route path="/seller/payments" element={
                <ProtectedRoute allowedRoles={['SELLER']}>
                  <SellerPaymentsPage />
                </ProtectedRoute>
              } />
              <Route path="/seller/messages" element={
                <ProtectedRoute allowedRoles={['SELLER']}>
                  <SellerMessagingPage />
                </ProtectedRoute>
              } />
              
              {/* Protected Routes - Admin */}
              <Route path="/admin/dashboard" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/products" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminProductsPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/categories" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminCategoriesPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/users" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminUsersPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/orders" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminOrdersPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/analytics" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminAnalyticsPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/discounts" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDiscountsPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/coupons" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminCouponsPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/pending-sellers" element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <PendingSellersPage />
                </ProtectedRoute>
              } />
              
              {/* 404 Route */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </MotionFade>
        </main>
      </div>
      <Footer />
      <SnackbarCenter />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <MessagingProvider>
        <Router>
          <AppContent />
        </Router>
      </MessagingProvider>
    </ThemeProvider>
  );
}

export default App;