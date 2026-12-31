import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DishCard } from '../components/DishCard';
import { DishImage } from '../components/DishImage';
import { Footer } from '../components/Footer';
import {
  ABOUT_CHEF_IMAGE,
  GALLERY_PHOTOS,
  HERO_BURGER_IMAGE,
  MENU_ITEMS,
  TESTIMONIALS,
} from '../../../scripts/TastyData';
import { formatINR } from '../../services/tastyService';
import { useAppState } from '../hooks/useAppHooks';
import type { MenuCategory } from '../types';

const HOME_CATEGORIES: { id: MenuCategory; label: string; icon: string; iconColor: string }[] = [
  { id: 'burgers', label: 'Gourmet Burgers', icon: 'lunch_dining', iconColor: 'text-white' },
  { id: 'fries', label: 'Artisan Fries', icon: 'fastfood', iconColor: 'text-secondary' },
  { id: 'pasta', label: 'Handmade Pasta', icon: 'dinner_dining', iconColor: 'text-primary' },
  { id: 'sandwiches', label: 'Toasted Sandwiches', icon: 'bakery_dining', iconColor: 'text-secondary' },
  { id: 'beverages', label: 'Craft Beverages', icon: 'local_bar', iconColor: 'text-tertiary' },
  { id: 'all', label: 'Chef Combos', icon: 'set_meal', iconColor: 'text-secondary' },
  { id: 'pizza', label: 'Wood-Fired Pizza', icon: 'local_pizza', iconColor: 'text-primary' },
  { id: 'desserts', label: 'Sweet Treats', icon: 'icecream', iconColor: 'text-secondary' },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    cart,
    addToCart,
    updateCartQty,
    setMenuCategory,
    applyPromo,
    setBookingDefaults,
    showToast,
  } = useAppState();

  const [zipInput, setZipInput] = useState('');
  const [zipVerified, setZipVerified] = useState(false);
  const [zipError, setZipError] = useState('');
  const [clubEmail, setClubEmail] = useState('');
  const [clubError, setClubError] = useState('');
  const [quickGuests, setQuickGuests] = useState(2);
  const [quickTime, setQuickTime] = useState('7:30 PM');

  const trackRef = useRef<HTMLDivElement>(null);

  const popularItems = MENU_ITEMS.slice(0, 8);
  const familyCombo = MENU_ITEMS.find((i) => i.id === 'family-combo')!;
  const getQty = (id: string) => cart.find((c) => c.id === id)?.qty ?? 0;

  const handleVerifyZip = (e: React.FormEvent) => {
    e.preventDefault();
    if (zipInput.trim().length < 3) {
      setZipVerified(false);
      setZipError('Please enter a valid zip code or neighborhood.');
      return;
    }
    setZipError('');
    setZipVerified(true);
  };

  const scrollCategories = (dir: 'prev' | 'next') => {
    trackRef.current?.scrollBy({ left: dir === 'prev' ? -280 : 280, behavior: 'smooth' });
  };

  const handleClubSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clubEmail.trim())) {
      setClubError('Please enter a valid email address to unlock your ₹400 voucher.');
      return;
    }
    setClubError('');
    applyPromo('TASTYFIRST');
    showToast(`Welcome to the Gastronomy Club! Voucher sent to ${clubEmail.trim()}.`);
    setClubEmail('');
  };

  return (
    <div className="flex flex-col w-full pb-16 lg:pb-0 pt-16 lg:pt-20 bg-espresso-canvas">
      {/* HERO SECTION */}
      <section className="relative w-full overflow-hidden bg-espresso-canvas py-12 lg:py-20 border-b border-warm-border">
        <div className="max-w-7xl mx-auto px-5 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Text Column */}
            <div className="lg:col-span-7 flex flex-col items-start">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-warm-stone-muted mb-5">
                <span className="inline-flex items-center gap-1.5 text-tertiary">
                  <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                  Live Kitchen Open Now
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-secondary">Free express delivery over ₹1,000</span>
                <span aria-hidden="true">·</span>
                <span>Downtown &amp; Metro 40001</span>
              </div>

              <h1 className="font-serif text-[38px] sm:text-[50px] lg:text-[56px] font-semibold text-warm-off-white mb-4 tracking-tight leading-[1.12] [text-wrap:balance]">
                Crafted with Passion, <br className="hidden sm:inline" />
                <span className="italic font-normal text-primary">Savor Every Bite.</span>
              </h1>

              <p className="text-base lg:text-[17px] text-warm-stone-muted max-w-xl mb-8 leading-relaxed">
                Artisan farm-to-table ingredients, flame-kissed wood-fired preparation, and
                chef-curated recipes delivered steaming hot to your doorstep in 30 minutes or less.
              </p>

              {/* CTA Pair */}
              <div className="flex flex-wrap items-center gap-4 mb-9 w-full sm:w-auto">
                <Link
                  to="/menu"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-primary-container text-white text-base font-semibold hover:bg-[#d63333] transition-all shadow-[0_6px_18px_-4px_rgba(201,42,42,0.45)] hover:scale-[1.01] whitespace-nowrap"
                >
                  <span>Order Now</span>
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </Link>
                <Link
                  to="/book-table"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-charcoal-surface border border-warm-border text-warm-off-white hover:bg-espresso-elevated text-base font-semibold transition-colors whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[20px] text-secondary">
                    table_restaurant
                  </span>
                  <span>Book a Table</span>
                </Link>
              </div>

              {/* Quick Postal Code Verifier */}
              <form
                onSubmit={handleVerifyZip}
                className="w-full max-w-md bg-charcoal-surface border border-warm-border p-2 rounded-2xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] focus-within:border-primary-container focus-within:ring-2 focus-within:ring-primary-container/25 transition-all"
              >
                <div className="flex items-center gap-2">
                  <div className="pl-3 text-primary flex items-center">
                    <span className="material-symbols-outlined text-[22px]">pin_drop</span>
                  </div>
                  <input
                    type="text"
                    value={zipInput}
                    onChange={(e) => setZipInput(e.target.value)}
                    placeholder="Enter delivery zip/area to verify arrival"
                    className="w-full bg-transparent py-2.5 text-sm text-warm-off-white placeholder:text-warm-stone-muted/60 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-warm-off-white text-espresso-canvas text-xs font-semibold shrink-0 hover:bg-warm-stone-muted transition-colors cursor-pointer"
                  >
                    Verify
                  </button>
                </div>
                {zipVerified && (
                  <div className="px-3 pt-2 pb-1 text-xs font-semibold text-tertiary flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px]">check_circle</span>
                    <span>
                      Express delivery confirmed for {zipInput}: 22–32 min average courier time
                    </span>
                  </div>
                )}
                {zipError && (
                  <div className="px-3 pt-2 pb-1 text-xs font-medium text-error">{zipError}</div>
                )}
              </form>
            </div>

            {/* Right Focal Hero Card */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full aspect-square max-w-lg rounded-3xl overflow-hidden border border-warm-border shadow-[0_12px_32px_-4px_rgba(0,0,0,0.55)]">
                <Link to={`/menu/${MENU_ITEMS[0].id}`} className="block w-full h-full">
                  <DishImage
                    src={HERO_BURGER_IMAGE}
                    alt="Truffle Smash Burger on toasted brioche bun"
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-4 right-4 bg-espresso-elevated/90 backdrop-blur-md border border-warm-border p-4 rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.5)] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs mb-0.5">
                      <span className="material-symbols-outlined material-symbols-filled text-[16px] text-secondary">
                        star
                      </span>
                      <span className="font-bold text-warm-off-white tabular-nums">4.9</span>
                      <span className="text-warm-stone-muted">(1.2k orders)</span>
                    </div>
                    <Link to={`/menu/${MENU_ITEMS[0].id}`}>
                      <h2 className="font-serif text-lg font-semibold text-warm-off-white hover:text-primary transition-colors leading-tight truncate">
                        Truffle Smash Burger
                      </h2>
                    </Link>
                    <p className="text-xs text-warm-stone-muted truncate">
                      Smoked provolone &amp; truffle glaze
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-lg font-bold text-primary block tabular-nums">
                      {formatINR(MENU_ITEMS[0].price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(MENU_ITEMS[0])}
                      className="mt-1 px-3 py-1 rounded-full bg-secondary/15 text-secondary border border-secondary/25 text-[11px] font-bold hover:bg-secondary/25 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      + Quick Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY SCROLL BAR */}
      <section className="w-full bg-espresso-canvas py-10">
        <div className="max-w-7xl mx-auto px-5 lg:px-12">
          <div className="flex items-center justify-between mb-6 gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
                Explore Culinary Categories
              </p>
              <h2 className="font-serif text-[28px] font-semibold text-warm-off-white">
                Satisfy Every Craving
              </h2>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollCategories('prev')}
                aria-label="Scroll categories left"
                className="w-9 h-9 rounded-full bg-charcoal-surface border border-warm-border hover:bg-espresso-elevated text-warm-off-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_left</span>
              </button>
              <button
                type="button"
                onClick={() => scrollCategories('next')}
                aria-label="Scroll categories right"
                className="w-9 h-9 rounded-full bg-charcoal-surface border border-warm-border hover:bg-espresso-elevated text-warm-off-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </button>
            </div>
          </div>

          <div
            ref={trackRef}
            className="flex gap-4 overflow-x-auto pb-4 scroll-smooth no-scrollbar"
          >
            {HOME_CATEGORIES.map((cat, idx) => (
              <button
                key={cat.label}
                type="button"
                onClick={() => {
                  setMenuCategory(cat.id);
                  navigate(`/menu?category=${cat.id}`);
                }}
                className={`shrink-0 flex items-center gap-3 px-5 py-3 rounded-2xl transition-all hover:-translate-y-0.5 whitespace-nowrap cursor-pointer ${
                  idx === 0
                    ? 'bg-primary-container text-white shadow-[0_6px_16px_-4px_rgba(201,42,42,0.45)]'
                    : 'bg-charcoal-surface border border-warm-border text-warm-off-white hover:bg-espresso-elevated shadow-[0_4px_12px_rgba(0,0,0,0.25)]'
                }`}
              >
                <span className={`material-symbols-outlined text-[22px] ${idx === 0 ? 'text-white' : cat.iconColor}`}>
                  {cat.icon}
                </span>
                <span className="text-sm font-semibold">{cat.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* THREE PROMOTIONAL OFFER BANNERS */}
      <section className="w-full bg-charcoal-surface/40 border-y border-warm-border py-14">
        <div className="max-w-7xl mx-auto px-5 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="relative rounded-3xl bg-secondary-container border border-secondary/30 p-7 flex flex-col justify-between overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
              <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-secondary/20 pointer-events-none" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-on-secondary-container/90 mb-2">
                  Limited Promotion
                </p>
                <h3 className="font-serif text-[22px] text-on-secondary-container leading-tight mb-2">
                  First Feast <br />
                  <span className="font-bold">30% OFF</span>
                </h3>
                <p className="text-sm text-on-secondary-container/85 mb-6">
                  Enjoy discount on your first culinary doorstep order.
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 relative z-10">
                <div className="px-3.5 py-1.5 rounded-lg bg-espresso-canvas border border-warm-border text-warm-off-white font-mono font-bold text-sm tracking-wider shadow-sm">
                  TASTYFIRST
                </div>
                <button
                  type="button"
                  onClick={() => applyPromo('TASTYFIRST')}
                  className="px-4 py-2 rounded-full bg-warm-off-white text-espresso-canvas text-xs font-semibold hover:bg-warm-stone-muted transition-colors whitespace-nowrap cursor-pointer"
                >
                  Apply Code
                </button>
              </div>
            </div>

            <div className="relative rounded-3xl bg-charcoal-surface border border-warm-border p-7 flex flex-col justify-between overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
              <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-primary/10 pointer-events-none" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
                  Dine-In Special
                </p>
                <h3 className="font-serif text-[22px] text-warm-off-white leading-tight mb-2">
                  Dine &amp; Wine <br />
                  <span className="text-primary font-bold">Weekend Pairing</span>
                </h3>
                <p className="text-sm text-warm-stone-muted mb-6">
                  Complimentary artisan vintage bottle pairing with reservations of 2 or more.
                </p>
              </div>
              <Link
                to="/book-table"
                className="inline-flex items-center gap-2 text-primary text-sm font-semibold hover:underline w-fit"
              >
                <span>Reserve your evening</span>
                <span className="material-symbols-outlined text-[18px]">calendar_today</span>
              </Link>
            </div>

            <div className="relative rounded-3xl bg-primary-container border border-primary/25 p-7 flex flex-col justify-between overflow-hidden shadow-[0_8px_24px_rgba(201,42,42,0.28)]">
              <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-white/10 pointer-events-none" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-on-primary-container mb-2">
                  Family Gathering
                </p>
                <h3 className="font-serif text-[22px] text-white leading-tight mb-2">
                  Bistro Family <br />
                  <span className="font-bold">Combo Pack</span>
                </h3>
                <p className="text-sm text-on-primary-container/90 mb-6">
                  2 Signature Mains, 2 Truffle Sides &amp; 4 Craft Sodas at just ₹1,599 (Save 25%).
                </p>
              </div>
              <div className="flex items-center justify-between relative z-10">
                <span className="text-xl font-bold text-white tabular-nums">₹1,599</span>
                <button
                  type="button"
                  onClick={() => addToCart(familyCombo)}
                  className="px-5 py-2 rounded-full bg-espresso-canvas border border-warm-border text-warm-off-white text-xs font-bold hover:bg-espresso-elevated transition-colors whitespace-nowrap cursor-pointer"
                >
                  Claim Combo
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT THE BISTRO */}
      <section className="w-full bg-espresso-canvas py-20">
        <div className="max-w-7xl mx-auto px-5 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden aspect-[4/3] border border-warm-border shadow-[0_12px_32px_-4px_rgba(0,0,0,0.5)]">
                <DishImage
                  src={ABOUT_CHEF_IMAGE}
                  alt="Artisan chef tossing fresh pasta over an open flame"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:right-6 bg-espresso-elevated border border-warm-border p-5 rounded-2xl shadow-[0_12px_32px_-4px_rgba(0,0,0,0.55)] flex items-center gap-4 max-w-xs">
                <div className="w-12 h-12 rounded-xl bg-tertiary/15 border border-tertiary/20 text-tertiary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[28px]">eco</span>
                </div>
                <div>
                  <span className="font-serif text-xl font-semibold text-warm-off-white block leading-none tabular-nums">
                    100%
                  </span>
                  <span className="text-xs text-warm-stone-muted">
                    Organic farm certified daily ingredients
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col items-start lg:pl-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary mb-2">
                Our Culinary Heritage
              </p>
              <h2 className="font-serif text-[32px] lg:text-[40px] font-semibold text-warm-off-white mb-6 leading-tight [text-wrap:balance]">
                Rooted in Tradition, <br />
                <span className="italic font-normal text-primary">Perfected by Fire.</span>
              </h2>
              <p className="text-base text-warm-stone-muted mb-8 leading-relaxed">
                At Tasty Foods, we reject shortcuts. Every morning begins with stone-ground flour,
                organic heirloom produce delivered from regional farms, and hand-selected prime
                cuts. Whether dining in our warm candlelit atrium or unwrapping our
                temperature-controlled box at home, you taste uncompromised craft.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 w-full pt-2">
                <div className="p-4 rounded-2xl bg-charcoal-surface border border-warm-border">
                  <div className="w-10 h-10 rounded-full bg-secondary/15 text-secondary flex items-center justify-center mb-3">
                    <span className="material-symbols-outlined text-[20px]">agriculture</span>
                  </div>
                  <h3 className="text-sm font-semibold text-warm-off-white mb-1">100% Organic</h3>
                  <p className="text-xs text-warm-stone-muted">
                    Direct partnership with regional growers.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-charcoal-surface border border-warm-border">
                  <div className="w-10 h-10 rounded-full bg-primary/15 text-primary flex items-center justify-center mb-3">
                    <span className="material-symbols-outlined text-[20px]">skillet</span>
                  </div>
                  <h3 className="text-sm font-semibold text-warm-off-white mb-1">20+ Master Chefs</h3>
                  <p className="text-xs text-warm-stone-muted">
                    Decades of artisan culinary training.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-charcoal-surface border border-warm-border">
                  <div className="w-10 h-10 rounded-full bg-tertiary/15 text-tertiary flex items-center justify-center mb-3">
                    <span className="material-symbols-outlined text-[20px]">timer</span>
                  </div>
                  <h3 className="text-sm font-semibold text-warm-off-white mb-1">&lt;35 Mins Hot</h3>
                  <p className="text-xs text-warm-stone-muted">
                    Insulated express transit packaging.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="w-full bg-charcoal-surface/40 border-y border-warm-border py-16">
        <div className="max-w-7xl mx-auto px-5 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Effortless Dining Experience
            </p>
            <h2 className="font-serif text-[32px] lg:text-[40px] font-semibold text-warm-off-white mt-1">
              From Kitchen to Table in 3 Steps
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-charcoal-surface border border-warm-border p-8 rounded-3xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] relative">
              <span className="font-serif text-4xl text-warm-border font-bold absolute top-5 right-6 select-none">
                01
              </span>
              <div className="w-14 h-14 rounded-2xl bg-primary-container text-white flex items-center justify-center mb-6 shadow-[0_4px_14px_rgba(201,42,42,0.4)]">
                <span className="material-symbols-outlined text-[28px]">restaurant_menu</span>
              </div>
              <h3 className="font-serif text-xl font-semibold text-warm-off-white mb-2">
                Choose Favorite Bites
              </h3>
              <p className="text-sm text-warm-stone-muted">
                Explore our curated seasonal menu with custom allergen and dietary filters tailored
                to your taste.
              </p>
            </div>

            <div className="bg-charcoal-surface border border-warm-border p-8 rounded-3xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] relative">
              <span className="font-serif text-4xl text-warm-border font-bold absolute top-5 right-6 select-none">
                02
              </span>
              <div className="w-14 h-14 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center mb-6 shadow-sm">
                <span className="material-symbols-outlined text-[28px]">touch_app</span>
              </div>
              <h3 className="font-serif text-xl font-semibold text-warm-off-white mb-2">
                Order Online or Book Table
              </h3>
              <p className="text-sm text-warm-stone-muted">
                Seamless one-tap contactless checkout or immediate table seat confirmation without
                waiting in lines.
              </p>
            </div>

            <div className="bg-charcoal-surface border border-warm-border p-8 rounded-3xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] relative">
              <span className="font-serif text-4xl text-warm-border font-bold absolute top-5 right-6 select-none">
                03
              </span>
              <div className="w-14 h-14 rounded-2xl bg-tertiary-container text-on-tertiary-container flex items-center justify-center mb-6 shadow-sm">
                <span className="material-symbols-outlined text-[28px]">delivery_dining</span>
              </div>
              <h3 className="font-serif text-xl font-semibold text-warm-off-white mb-2">
                Swift Delivery or Dine-In
              </h3>
              <p className="text-sm text-warm-stone-muted">
                Track temperature-locked thermal delivery live on map, or enjoy seamless on-spot
                service at our bistro.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR ITEMS GRID */}
      <section className="w-full bg-espresso-canvas py-20" id="popular-menu">
        <div className="max-w-7xl mx-auto px-5 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
                Chef Recommends
              </p>
              <h2 className="font-serif text-[32px] lg:text-[40px] font-semibold text-warm-off-white mt-1">
                Most Loved Creations
              </h2>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline w-fit"
            >
              <span>View Full Menu</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularItems.map((item) => (
              <DishCard
                key={item.id}
                item={item}
                qty={getQty(item.id)}
                onAdd={addToCart}
                onUpdateQty={updateCartQty}
                variant="home"
              />
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="w-full bg-charcoal-surface/40 border-y border-warm-border py-20">
        <div className="max-w-7xl mx-auto px-5 lg:px-12">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
                Verified Testimonials
              </p>
              <h2 className="font-serif text-[32px] lg:text-[40px] font-semibold text-warm-off-white mt-1">
                What Our Diners Say
              </h2>
            </div>
            <div className="flex items-center gap-2 mt-4 md:mt-0">
              <div className="flex text-secondary">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    className="material-symbols-outlined material-symbols-filled text-[20px]"
                  >
                    star
                  </span>
                ))}
              </div>
              <span className="text-base font-bold text-warm-off-white tabular-nums">4.9 / 5</span>
              <span className="text-sm text-warm-stone-muted">(4,800+ Foodies)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.id}
                className="bg-charcoal-surface border border-warm-border p-7 rounded-3xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex text-secondary mb-4">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className="material-symbols-outlined material-symbols-filled text-[18px]"
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <p className="text-sm text-warm-off-white leading-relaxed mb-6 italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-full font-bold flex items-center justify-center ${t.badgeClass}`}
                  >
                    {t.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm font-semibold text-warm-off-white leading-none">
                        {t.name}
                      </h3>
                      <span
                        className="material-symbols-outlined text-tertiary text-[16px]"
                        title="Verified Diner"
                      >
                        verified
                      </span>
                    </div>
                    <span className="text-xs text-warm-stone-muted">{t.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VISUAL FOOD GALLERY GRID */}
      <section className="w-full bg-espresso-canvas py-20">
        <div className="max-w-7xl mx-auto px-5 lg:px-12">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
              The Kitchen Atmosphere
            </p>
            <h2 className="font-serif text-[32px] lg:text-[40px] font-semibold text-warm-off-white mt-1">
              Moments at Tasty Foods
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {GALLERY_PHOTOS.map((photo) => (
              <div
                key={photo.id}
                className="group relative rounded-3xl overflow-hidden aspect-[4/5] border border-warm-border shadow-[0_4px_20px_-2px_rgba(0,0,0,0.4)]"
              >
                <DishImage
                  src={photo.image}
                  alt={photo.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-85 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6">
                  <span className="text-warm-off-white font-semibold text-base">{photo.title}</span>
                  <span className="text-warm-stone-muted text-xs">{photo.subtitle}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TABLE BOOKING QUICK WIDGET */}
      <section className="w-full bg-charcoal-surface/40 border-t border-warm-border py-16">
        <div className="max-w-5xl mx-auto px-5 lg:px-12">
          <div className="bg-charcoal-surface border border-warm-border rounded-3xl p-8 lg:p-12 shadow-[0_12px_32px_-4px_rgba(0,0,0,0.45)] flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-md">
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
                Guaranteed Seating
              </p>
              <h2 className="font-serif text-[28px] font-semibold text-warm-off-white mt-1 mb-3">
                Reserve an Intimate Table
              </h2>
              <p className="text-sm text-warm-stone-muted">
                Planning a date night or celebratory gathering? Lock your preferred time and receive
                our complimentary amuse-bouche upon arrival.
              </p>
            </div>
            <div className="w-full md:w-auto flex flex-col sm:flex-row gap-3">
              <div className="flex items-center px-4 py-2.5 rounded-2xl bg-espresso-canvas border border-warm-border">
                <span className="material-symbols-outlined text-[18px] text-warm-stone-muted mr-2">
                  group
                </span>
                <select
                  aria-label="Number of guests"
                  value={quickGuests}
                  onChange={(e) => setQuickGuests(Number(e.target.value))}
                  className="bg-transparent text-sm text-warm-off-white focus:outline-none"
                >
                  <option value={2}>2 Guests</option>
                  <option value={4}>4 Guests</option>
                  <option value={6}>6+ Guests</option>
                </select>
              </div>
              <div className="flex items-center px-4 py-2.5 rounded-2xl bg-espresso-canvas border border-warm-border">
                <span className="material-symbols-outlined text-[18px] text-warm-stone-muted mr-2">
                  schedule
                </span>
                <select
                  aria-label="Preferred seating time"
                  value={quickTime}
                  onChange={(e) => setQuickTime(e.target.value)}
                  className="bg-transparent text-sm text-warm-off-white focus:outline-none"
                >
                  <option value="7:00 PM">Tonight, 7:00 PM</option>
                  <option value="7:30 PM">Tonight, 7:30 PM</option>
                  <option value="8:15 PM">Tonight, 8:15 PM</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBookingDefaults({ guests: quickGuests, timeSlot: quickTime });
                  navigate('/book-table');
                }}
                className="px-6 py-3 rounded-full bg-primary-container text-white text-sm font-semibold hover:bg-[#d63333] transition-colors shrink-0 shadow-[0_6px_18px_-4px_rgba(201,42,42,0.45)] whitespace-nowrap cursor-pointer"
              >
                Book Table
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER & LOYALTY CLUB BAR */}
      <section className="w-full bg-espresso-canvas py-14">
        <div className="max-w-7xl mx-auto px-5 lg:px-12">
          <div className="bg-espresso-elevated border border-warm-border rounded-3xl p-8 lg:p-12 shadow-[0_8px_24px_rgba(0,0,0,0.4)] flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-secondary/15 border border-secondary/25 text-secondary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[36px]">loyalty</span>
              </div>
              <div>
                <h3 className="font-serif text-[22px] font-semibold text-warm-off-white">
                  Join the Tasty Gastronomy Club
                </h3>
                <p className="text-sm text-warm-stone-muted">
                  Receive a <strong className="text-primary font-bold">₹400 welcoming dining voucher</strong> and access private secret tasting menus.
                </p>
              </div>
            </div>
            <form
              onSubmit={handleClubSubmit}
              noValidate
              className="w-full lg:w-auto space-y-1.5"
            >
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <input
                  type="email"
                  value={clubEmail}
                  onChange={(e) => {
                    setClubEmail(e.target.value);
                    if (clubError) setClubError('');
                  }}
                  placeholder="Enter your email address"
                  className="w-full sm:w-80 px-5 py-3 rounded-full bg-espresso-canvas border border-warm-border text-sm text-warm-off-white placeholder:text-warm-stone-muted/60 focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/25"
                />
                <button
                  type="submit"
                  className="w-full sm:w-auto px-7 py-3 rounded-full bg-warm-off-white text-espresso-canvas text-xs font-semibold hover:bg-warm-stone-muted transition-colors shrink-0 whitespace-nowrap cursor-pointer"
                >
                  Unlock ₹400 Voucher
                </button>
              </div>
              {clubError && <p className="text-xs text-error font-medium px-3">{clubError}</p>}
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
