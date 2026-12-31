import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DishCard } from '../components/DishCard';
import { DishImage } from '../components/DishImage';
import { EmptyStateCard, ErrorRetryCard } from '../components/StateFeedback';
import { useAppState, useAsyncResource } from '../hooks/useAppHooks';
import { formatINR, fetchDishById, getRelatedDishes } from '../../services/tastyService';

export const MenuItemDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const { cart, addToCart, updateCartQty, setIsCartOpen } = useAppState();
  const [selectedQty, setSelectedQty] = useState(1);

  const { data: item, loading, error, reload } = useAsyncResource(() => fetchDishById(id), [id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-5 lg:px-12 pt-28 pb-24 animate-pulse space-y-6">
        <div className="h-4 w-32 bg-charcoal-surface rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 aspect-[4/3] rounded-3xl bg-charcoal-surface border border-warm-border" />
          <div className="lg:col-span-6 space-y-4">
            <div className="h-8 w-3/4 bg-charcoal-surface rounded" />
            <div className="h-4 w-full bg-espresso-elevated rounded" />
            <div className="h-10 w-40 bg-charcoal-surface rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-5 pt-28 pb-24">
        <ErrorRetryCard message={error} onRetry={reload} />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-5 pt-28 pb-24">
        <EmptyStateCard
          icon="restaurant_menu"
          title="Dish not found"
          description="We couldn't find that creation on today's seasonal menu. Explore our full kitchen selection."
          actionLabel="Back to Full Menu"
          onAction={() => window.history.back()}
        />
      </div>
    );
  }

  const related = getRelatedDishes(item, 3);
  const inCartQty = cart.find((c) => c.id === item.id)?.qty ?? 0;

  return (
    <div className="w-full max-w-7xl mx-auto px-5 lg:px-12 pt-24 lg:pt-28 pb-24 space-y-14">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/menu"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-warm-stone-muted hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>Back to Menu</span>
        </Link>
        <span className="text-xs font-mono text-warm-stone-muted">SKU {item.sku}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <div className="relative rounded-3xl overflow-hidden aspect-[4/3] bg-charcoal-surface border border-warm-border shadow-[0_12px_32px_-4px_rgba(0,0,0,0.5)]">
            <DishImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-espresso-canvas/90 border border-warm-border backdrop-blur-md text-xs font-bold shadow-sm ${item.diet === 'veg' ? 'text-tertiary' : 'text-primary'
                  }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full ${item.diet === 'veg' ? 'bg-tertiary' : 'bg-primary-container'
                    }`}
                />
                {item.diet === 'veg' ? 'Vegetarian' : 'Non-Veg'}
              </span>
              {item.isChefSpecial && (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-espresso-elevated/95 border border-secondary/30 text-secondary text-xs font-bold shadow-sm">
                  Chef&apos;s Special
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-secondary mb-1 capitalize">
              {item.category} · {item.prepTime} Prep
            </p>
            <h1 className="font-serif text-3xl lg:text-[42px] font-semibold text-warm-off-white leading-tight">
              {item.name}
            </h1>
            <div className="flex items-center gap-4 mt-3 text-sm text-warm-stone-muted">
              <span className="inline-flex items-center gap-1 font-bold text-warm-off-white tabular-nums">
                <span className="material-symbols-outlined material-symbols-filled text-secondary text-[18px]">
                  star
                </span>
                {item.rating.toFixed(1)} Diner Score
              </span>
              {item.spiceLabel && <span>· {item.spiceLabel}</span>}
            </div>
          </div>

          <p className="text-base text-warm-stone-muted leading-relaxed">{item.description}</p>

          {item.shortSpec && (
            <div className="p-4 rounded-2xl bg-charcoal-surface border border-warm-border text-sm text-warm-off-white flex items-center gap-3">
              <span className="material-symbols-outlined text-primary">skillet</span>
              <span>
                <strong>Kitchen Preparation:</strong> {item.shortSpec}
              </span>
            </div>
          )}

          <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-warm-border">
            <div>
              <span className="text-xs text-warm-stone-muted block">Price per serving</span>
              <span className="font-serif text-3xl font-bold text-primary tabular-nums">
                {formatINR(item.price)}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-3 px-3 py-2 rounded-full bg-espresso-elevated border border-warm-border">
                <button
                  type="button"
                  onClick={() => setSelectedQty((q) => Math.max(1, q - 1))}
                  className="w-7 h-7 rounded-full bg-charcoal-surface border border-warm-border text-primary flex items-center justify-center hover:bg-surface-container-high cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">remove</span>
                </button>
                <span className="text-sm font-bold min-w-[18px] text-center text-warm-off-white tabular-nums">
                  {selectedQty}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedQty((q) => q + 1)}
                  className="w-7 h-7 rounded-full bg-primary-container text-white flex items-center justify-center hover:bg-[#d63333] cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  addToCart(item, selectedQty);
                  setIsCartOpen(true);
                }}
                className="px-7 py-3.5 rounded-full bg-primary-container hover:bg-[#d63333] text-white text-sm font-bold shadow-[0_6px_18px_-4px_rgba(201,42,42,0.45)] transition-colors cursor-pointer"
              >
                Add to Order · {formatINR(item.price * selectedQty)}
              </button>
            </div>
          </div>

          {inCartQty > 0 && (
            <p className="text-xs font-semibold text-tertiary tabular-nums">
              Currently in your basket: {inCartQty} {inCartQty === 1 ? 'portion' : 'portions'}
            </p>
          )}
        </div>
      </div>

      {/* Pairing Recommendations */}
      <section className="space-y-6 pt-6 border-t border-warm-border">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-2xl font-semibold text-warm-off-white">
            Pairs Wonderfully With
          </h2>
          <Link to="/menu" className="text-xs font-bold text-primary hover:underline">
            Explore Full Menu →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {related.map((rel) => (
            <DishCard
              key={rel.id}
              item={rel}
              qty={cart.find((c) => c.id === rel.id)?.qty ?? 0}
              onAdd={addToCart}
              onUpdateQty={updateCartQty}
              variant="menu"
            />
          ))}
        </div>
      </section>
    </div>
  );
};
