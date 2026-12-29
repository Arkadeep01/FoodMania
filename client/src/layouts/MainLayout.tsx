import React from 'react';
import { Outlet } from 'react-router-dom';
import { CartDrawer } from '../components/CartDrawer';
import { Navbar } from '../components/Navbar';

export const MainLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-espresso-canvas text-warm-off-white font-sans antialiased selection:bg-primary-container/30 selection:text-primary">
      <Navbar />
      <Outlet />
      <CartDrawer />
    </div>
  );
};
