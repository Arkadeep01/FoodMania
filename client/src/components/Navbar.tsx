import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BRAND_LOGO_URL } from '../../../scripts/TastyData';
import { formatINR } from '../../services/tastyService';
import { useAppState, useAuth, useCartSummary } from '../hooks/useAppHooks';
import { ThemeToggle } from './ThemeToggle';

const PRIMARY_LINKS = [
  { to: '/', label: 'Home', mobileLabel: 'Home', icon: 'home', end: true },
  { to: '/menu', label: 'Menu', mobileLabel: 'Menu', icon: 'restaurant_menu', end: false },
  { to: '/book-table', label: 'Book Table', mobileLabel: 'Book', icon: 'table_restaurant', end: false },
  { to: '/track-order', label: 'Track Order', mobileLabel: 'Track', icon: 'local_shipping', end: false },
  { to: '/table', label: 'table', mobileLabel: 'table', icon: 'room_service', end: false },
];

export const Navbar: React.FC = () => {
  const { setIsCartOpen } = useAppState();
  const { count, total } = useCartSummary();
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-charcoal-surface/85 backdrop-blur-xl shadow-editorial-header border-b border-warm-border">
        <div className="h-16 lg:h-20 max-w-7xl mx-auto px-5 lg:px-12 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-3 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
          >
            <img
              src={BRAND_LOGO_URL}
              alt="Tasty Foods"
              referrerPolicy="no-referrer"
              className="h-8 w-8 object-contain rounded-lg"
            />
            <span className="font-serif text-xl font-bold text-warm-off-white tracking-tight whitespace-nowrap shrink-0">
              Tasty Foods
            </span>
          </Link>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            {PRIMARY_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-full text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${isActive
                    ? 'bg-primary-container text-white shadow-[0_4px_14px_-2px_rgba(201,42,42,0.45)]'
                    : 'text-warm-stone-muted hover:text-warm-off-white hover:bg-espresso-elevated'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Theme Toggle, Cart & Primary Action + Mobile Hamburger */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle variant="segmented" />
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open cart drawer"
              className="flex items-center gap-2 px-3 py-2 rounded-full bg-espresso-elevated border border-warm-border hover:bg-surface-container-high transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <div className="relative flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px] text-warm-off-white">
                  shopping_bag
                </span>
                {count > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-primary-container text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center leading-none tabular-nums">
                    {count}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-warm-off-white tabular-nums">
                {formatINR(total)}
              </span>
            </button>

            <Link
              to="/menu"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-primary-container text-white text-sm font-semibold hover:bg-[#d63333] transition-colors shadow-[0_6px_18px_-4px_rgba(201,42,42,0.45)] whitespace-nowrap shrink-0"
            >
              Order Now
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-10 h-10 rounded-full bg-espresso-elevated border border-warm-border hover:bg-surface-container-high flex items-center justify-center text-warm-off-white transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Hamburger Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-espresso-elevated border-t border-warm-border px-5 py-4 space-y-2 shadow-editorial-elevated">
            <div className="grid grid-cols-2 gap-2">
              {PRIMARY_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${isActive
                      ? 'bg-primary-container text-white'
                      : 'bg-charcoal-surface border border-warm-border text-warm-off-white hover:bg-surface-container-high'
                    }`
                  }
                >
                  <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
              <NavLink
                to="/pos/kds"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${isActive
                    ? 'bg-primary-container text-white'
                    : 'bg-charcoal-surface border border-warm-border text-warm-off-white hover:bg-surface-container-high'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[18px]">skillet</span>
                <span>Kitchen KDS</span>
              </NavLink>
            </div>
            <div className="pt-2 border-t border-warm-border flex items-center justify-between text-xs">
              {isAuthenticated && user ? (
                <>
                  <span className="text-warm-stone-muted">
                    Signed in as <strong className="text-warm-off-white">{user.name}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="font-bold text-primary cursor-pointer"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="font-bold text-primary"
                >
                  Staff &amp; Manager Sign In →
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-charcoal-surface/95 backdrop-blur-xl shadow-editorial-bottom border-t border-warm-border"
        aria-label="Mobile navigation"
      >
        <div className="flex justify-around items-center h-14 px-2">
          {PRIMARY_LINKS.slice(0, 5).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 min-w-[44px] min-h-[44px] px-2 transition-colors ${isActive ? 'text-primary font-semibold' : 'text-warm-stone-muted hover:text-warm-off-white'
                }`
              }
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              <span className="text-[11px] leading-none whitespace-nowrap">{item.mobileLabel}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
};
