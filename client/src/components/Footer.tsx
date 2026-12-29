import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND_LOGO_URL } from '../../../scripts/TastyData';
import { useAppState } from '../hooks/useAppHooks';

export const Footer: React.FC = () => {
  const { showToast } = useAppState();
  const [footerEmail, setFooterEmail] = useState('');
  const [footerError, setFooterError] = useState('');

  const handleFooterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!footerEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(footerEmail.trim())) {
      setFooterError('Please enter a valid email address.');
      return;
    }
    setFooterError('');
    showToast(`Subscribed ${footerEmail.trim()} to Table Notes & Chef Releases.`);
    setFooterEmail('');
  };

  return (
    <footer className="w-full bg-charcoal-surface border-t border-warm-border">
      <div className="max-w-7xl mx-auto px-5 lg:px-12 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12">
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3 mb-4">
              <img
                src={BRAND_LOGO_URL}
                alt="Tasty Foods Logo"
                referrerPolicy="no-referrer"
                className="h-8 w-8 object-contain rounded-lg"
              />
              <span className="font-serif text-xl font-semibold text-warm-off-white">
                Tasty Foods
              </span>
            </Link>
            <p className="text-sm text-warm-stone-muted max-w-sm mb-6">
              Crafted with heirloom ingredients, mindful fire, and culinary soul. A destination for
              authentic gourmet comfort delivered directly to your gathering table.
            </p>
            <button
              type="button"
              onClick={() => showToast('WhatsApp Order Concierge ready at +1 (800) 555-FOOD.')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-tertiary/15 border border-tertiary/25 text-tertiary text-xs font-semibold hover:bg-tertiary/20 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">chat</span>
              <span>WhatsApp Order Concierge: +1 (800) 555-FOOD</span>
            </button>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-base font-semibold text-warm-off-white mb-4">Navigation</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/menu" className="text-warm-stone-muted hover:text-primary transition-colors">
                  Our Menu
                </Link>
              </li>
              <li>
                <Link
                  to="/book-table"
                  className="text-warm-stone-muted hover:text-primary transition-colors"
                >
                  Book a Table
                </Link>
              </li>
              <li>
                <Link
                  to="/track-order"
                  className="text-warm-stone-muted hover:text-primary transition-colors"
                >
                  Live Order Status
                </Link>
              </li>
              <li>
                <Link
                  to="/table/7"
                  className="text-warm-stone-muted hover:text-primary transition-colors"
                >
                  Table 7 Dine-In
                </Link>
              </li>
              <li>
                <Link to="/pos" className="text-warm-stone-muted hover:text-primary transition-colors">
                  Staff POS Register
                </Link>
              </li>
              <li>
                <Link
                  to="/portal"
                  className="text-warm-stone-muted hover:text-primary transition-colors"
                >
                  Culinary Portal
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-base font-semibold text-warm-off-white mb-4">Kitchen &amp; Hours</h4>
            <div className="space-y-3 text-sm text-warm-stone-muted">
              <div>
                <div className="font-semibold text-warm-off-white">Dining &amp; Delivery</div>
                <p>Mon – Thu: 11:30 AM – 10:00 PM</p>
                <p>Fri – Sun: 11:00 AM – 11:30 PM</p>
              </div>
              <div>
                <div className="font-semibold text-warm-off-white">Artisan Location</div>
                <p>420 Market Street, Downtown</p>
                <p>Metro 40001 · Valet Available</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-base font-semibold text-warm-off-white mb-4">Table Notes &amp; Offers</h4>
            <p className="text-sm text-warm-stone-muted mb-4">
              Subscribe to receive seasonal chef specials, secret cellar releases, and invitations.
            </p>
            <form onSubmit={handleFooterSubmit} className="space-y-2" noValidate>
              <div className="flex items-center rounded-full bg-espresso-canvas border border-warm-border p-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.25)] focus-within:border-primary-container focus-within:ring-2 focus-within:ring-primary-container/25">
                <input
                  type="email"
                  value={footerEmail}
                  onChange={(e) => {
                    setFooterEmail(e.target.value);
                    if (footerError) setFooterError('');
                  }}
                  placeholder="Your email address"
                  className="w-full px-3 py-1.5 bg-transparent text-sm text-warm-off-white placeholder:text-warm-stone-muted/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-primary-container text-white text-xs font-semibold hover:bg-[#d63333] transition-colors shrink-0 cursor-pointer"
                >
                  Join
                </button>
              </div>
              {footerError && <p className="text-xs text-error font-medium px-2">{footerError}</p>}
            </form>
          </div>
        </div>

        <div className="pt-6 border-t border-warm-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-warm-stone-muted">
          <p>© 2026 Tasty Foods Hospitality Group. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => showToast('Allergen & Dietary Guide available at every table.')}
              className="hover:text-warm-off-white transition-colors cursor-pointer"
            >
              Allergen Guide
            </button>
            <button
              type="button"
              onClick={() => showToast('Standard hospitality privacy policy applies.')}
              className="hover:text-warm-off-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
