import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DishCard } from '../components/DishCard';
import { EmptyStateCard, ErrorRetryCard, LoadingGridSkeleton } from '../components/StateFeedback';
import { useAppState, useAsyncResource, useCartSummary } from '../hooks/useAppHooks';
import { formatINR, fetchMenuCatalog } from '../../services/tastyService';
import type { MenuCategory } from '../types';

const CATEGORY_TABS: { id: MenuCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'burgers', label: 'Gourmet Burgers' },
  { id: 'fries', label: 'Artisan Fries' },
  { id: 'pasta', label: 'Handmade Pasta' },
  { id: 'sandwiches', label: 'Toasted Sandwiches' },
  { id: 'pizza', label: 'Wood-Fired Pizza' },
  { id: 'beverages', label: 'Craft Beverages' },
  { id: 'desserts', label: 'Desserts' },
];

type DietaryFilter = 'veg' | 'non-veg' | 'special' | null;
type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export const MenuPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { cart, addToCart, updateCartQty, setIsCartOpen, menuCategory, setMenuCategory } =
    useAppState();
  const { count, subtotal } = useCartSummary();

  const urlCategory = searchParams.get('category') as MenuCategory | null;
  const initialCat = urlCategory ?? menuCategory;

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<MenuCategory>(initialCat);
  const [activeFilter, setActiveFilter] = useState<DietaryFilter>(null);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const { data: catalog, loading, error, reload } = useAsyncResource(() => fetchMenuCatalog(110), []);

  const handleCategoryChange = (cat: MenuCategory) => {
    setActiveCategory(cat);
    setMenuCategory(cat);
    if (cat === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredItems = useMemo(() => {
    if (!catalog) return [];
    const q = searchQuery.trim().toLowerCase();
    const list = catalog.filter((item) => {
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchesFilter =
        !activeFilter ||
        (activeFilter === 'veg' && item.diet === 'veg') ||
        (activeFilter === 'non-veg' && item.diet === 'non-veg') ||
        (activeFilter === 'special' && Boolean(item.isChefSpecial));
      return matchesSearch && matchesCategory && matchesFilter;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [catalog, searchQuery, activeCategory, activeFilter, sortBy]);

  const getQty = (id: string) => cart.find((c) => c.id === id)?.qty ?? 0;

  const resetAll = () => {
    setSearchQuery('');
    handleCategoryChange('all');
    setActiveFilter(null);
    setSortBy('featured');
  };

  return (
    <div className="flex flex-col relative w-full max-w-7xl mx-auto px-5 lg:px-12 pt-24 lg:pt-28 pb-36 flex-1">
      {/* Page Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6">
        <div>
          <h1 className="font-serif text-[32px] lg:text-[40px] font-semibold text-warm-off-white leading-tight">
            Our Menu
          </h1>
          <p className="text-base text-warm-stone-muted mt-1">
            Crafted fresh to order with locally sourced ingredients. Click any dish for pairing notes.
          </p>
        </div>

        <div className="w-full md:w-96 flex items-center gap-2">
          <div className="relative flex items-center w-full bg-charcoal-surface border border-warm-border rounded-xl shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] px-4 py-3 focus-within:border-primary-container focus-within:ring-2 focus-within:ring-primary-container/25 transition-all">
            <span className="material-symbols-outlined text-warm-stone-muted text-[20px] mr-3">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search burgers, pasta, fries..."
              className="w-full bg-transparent text-warm-off-white placeholder:text-warm-stone-muted/60 text-sm focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="ml-2 w-6 h-6 rounded-full bg-espresso-elevated flex items-center justify-center text-warm-stone-muted hover:text-warm-off-white transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8">
        <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar">
          {CATEGORY_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleCategoryChange(tab.id)}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${active
                  ? 'bg-primary-container text-white shadow-[0_4px_14px_-2px_rgba(201,42,42,0.45)]'
                  : 'bg-charcoal-surface border border-warm-border text-warm-stone-muted hover:text-warm-off-white hover:bg-espresso-elevated'
                  }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto shrink-0 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveFilter(activeFilter === 'veg' ? null : 'veg')}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${activeFilter === 'veg'
              ? 'bg-primary-container text-white'
              : 'bg-charcoal-surface border border-warm-border text-warm-stone-muted hover:text-warm-off-white hover:bg-espresso-elevated'
              }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${activeFilter === 'veg' ? 'bg-white' : 'bg-tertiary'
                }`}
            />
            Veg
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter(activeFilter === 'non-veg' ? null : 'non-veg')}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${activeFilter === 'non-veg'
              ? 'bg-primary-container text-white'
              : 'bg-charcoal-surface border border-warm-border text-warm-stone-muted hover:text-warm-off-white hover:bg-espresso-elevated'
              }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${activeFilter === 'non-veg' ? 'bg-white' : 'bg-primary-container'
                }`}
            />
            Non-Veg
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter(activeFilter === 'special' ? null : 'special')}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${activeFilter === 'special'
              ? 'bg-primary-container text-white'
              : 'bg-charcoal-surface border border-warm-border text-warm-stone-muted hover:text-warm-off-white hover:bg-espresso-elevated'
              }`}
          >
            <span
              className={`material-symbols-outlined material-symbols-filled text-[15px] ${activeFilter === 'special' ? 'text-white' : 'text-secondary'
                }`}
            >
              auto_awesome
            </span>
            Chef&apos;s Special
          </button>

          <select
            aria-label="Sort menu items"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="shrink-0 px-3.5 py-2 rounded-full bg-charcoal-surface border border-warm-border text-xs font-semibold text-warm-off-white focus:outline-none cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="rating">Highest Rated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Menu Grid / Loading / Error / Empty */}
      {loading ? (
        <LoadingGridSkeleton count={6} />
      ) : error ? (
        <ErrorRetryCard message={error} onRetry={reload} />
      ) : filteredItems.length === 0 ? (
        <EmptyStateCard
          icon="restaurant"
          title="No dishes found"
          description="Try clearing your filters or searching for another craving."
          actionLabel="Show All Dishes"
          onAction={resetAll}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <DishCard
              key={item.id}
              item={item}
              qty={getQty(item.id)}
              onAdd={addToCart}
              onUpdateQty={updateCartQty}
              variant="menu"
            />
          ))}
        </div>
      )}

      {/* Sticky Bottom Cart Bar */}
      <div className="fixed bottom-16 lg:bottom-6 left-1/2 -translate-x-1/2 z-30 w-full max-w-md px-4 pointer-events-none">
        <div className="pointer-events-auto flex items-center justify-between bg-espresso-elevated/95 backdrop-blur-xl rounded-full px-4 py-2.5 shadow-[0_-6px_24px_0_rgba(0,0,0,0.45),0_8px_24px_rgba(0,0,0,0.45)] border border-warm-border">
          <div className="flex items-center gap-2.5 pl-1">
            <div className="w-9 h-9 rounded-full bg-primary/15 border border-primary/20 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-warm-off-white tabular-nums">
              {count} {count === 1 ? 'Item' : 'Items'} · {formatINR(subtotal)}
              </span>
              <span className="text-xs text-warm-stone-muted">Ready for checkout</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-primary-container text-white text-sm font-semibold shadow-[0_4px_14px_rgba(201,42,42,0.4)] hover:bg-[#d63333] hover:scale-[1.02] active:scale-95 transition-all whitespace-nowrap cursor-pointer"
          >
            View Cart
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
};
