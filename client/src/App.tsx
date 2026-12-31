import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
// import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastBanner } from './components/ToastBanner';
import { AppStateProvider } from './context/AppStateContext';
import { AuthProvider } from './context/AuthContext';
import { MainLayout } from './layouts/MainLayout';

import { HomePage } from './pages/HomePage';
import { MenuItemDetailPage } from './pages/MenuItemDetailPage';
import { MenuPage } from './pages/MenuPage';
import { TableBookingPage } from './pages/TableBookingPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { TableDineInPage } from './pages/TableDineInPage';
import { NotFoundPage } from './pages/NotFoundPage';





const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};



export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppStateProvider>
          <ScrollToTop />
          <Routes>
            {/* Storefront Routes */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/menu" element={<MenuPage />} />
              <Route path="/menu/:id" element={<MenuItemDetailPage />} />
              <Route path="/book-table" element={<TableBookingPage />} />
              <Route path="/track-order" element={<OrderTrackingPage />} />
              <Route path="/track-order/:orderId" element={<OrderTrackingPage />} />
              <Route path="/table/:tableId" element={<TableDineInPage />} />
              <Route path="/table" element={<Navigate to="/table/7" replace />} />
              <Route path="/checkout" element={<CheckoutPage />} />

              {/* 404 Catch-All Route */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
          <ToastBanner />
        </AppStateProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
