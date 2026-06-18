import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import ProfilePage from './pages/ProfilePage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminInventory from './pages/admin/AdminInventory';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute from './components/common/AdminRoute';
import { PayPalScriptProvider } from '@paypal/react-paypal-js';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <PayPalScriptProvider options={{ deferLoading: true }}>
          <Router>
            <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/proizvodi" element={<ProductsPage />} />
                <Route path="/proizvod/:id" element={<ProductDetailPage />} />
                <Route path="/prijava" element={<LoginPage />} />
                <Route path="/registracija" element={<RegisterPage />} />
                <Route path="/korpa" element={<CartPage />} />
                
                {/* Zaštićene korisničke rute */}
                <Route path="/placanje" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
                <Route path="/profil" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                <Route path="/moje-porudzbine" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
                <Route path="/porudzbina/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
                
                {/* Admin rute */}
                <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                <Route path="/admin/proizvodi" element={<AdminRoute><AdminProducts /></AdminRoute>} />
                <Route path="/admin/porudzbine" element={<AdminRoute><AdminOrders /></AdminRoute>} />
                <Route path="/admin/zalihe" element={<AdminRoute><AdminInventory /></AdminRoute>} />
              </Routes>
            </main>
            <Footer />
          </div>
          </Router>
        </PayPalScriptProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
