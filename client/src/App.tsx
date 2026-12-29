import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
// import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastBanner } from './components/ToastBanner';
import { AppStateProvider } from './context/AppStateContext';
import { AuthProvider } from './context/AuthContext';
import { MainLayout } from './layouts/MainLayout';

import { HomePage } from './pages/HomePage';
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
