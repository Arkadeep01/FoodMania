import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatINR } from '../../services/tastyService';
import { useAppState, useCartSummary } from '../hooks/useAppHooks';
import { DishImage } from './DishImage';

export const CartDrawer: React.FC = () => {
  const navigate = useNavigate();
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    fulfillment,
    setFulfillment,
    updateCartQty,
    appliedPromo,
    applyPromo,
    removePromo,
  } = useAppState();
  const { count, subtotal, deliveryFee, taxes, discount, total } = useCartSummary();

  const [promoInput, setPromoInput] = useState(appliedPromo ?? '');
  const [promoError, setPromoError] = useState('');

  if (!isCartOpen) return null;

  const handleApplyPromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setPromoError('Enter a promo code such as TASTYFIRST or WELCOME10.');
      return;
    }
    if (cleaned === 'TASTYFIRST' || cleaned === 'WELCOME10') {
      setPromoError('');
      applyPromo(cleaned);
    } else {
      setPromoError('Invalid code. Try TASTYFIRST (₹200 off) or WELCOME10 (10% off).');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Order basket">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="fixed right-0 top-0 bottom-0 z-10 w-full sm:w-[400px] bg-espresso-elevated border-l border-warm-border shadow-editorial-elevated flex flex-col justify-between">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 bg-espresso-elevated flex items-center justify-between border-b border-warm-border shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="font-serif text-xl font-semibold text-warm-off-white">Your Order</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/20 text-xs font-semibold tabular-nums">
              {count} {count === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close basket"
            className="w-8 h-8 rounded-full flex items-center justify-center text-warm-stone-muted hover:bg-surface-container-high hover:text-warm-off-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Scrollable Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          <div className="p-1 rounded-full bg-charcoal-surface border border-warm-border flex items-center">
            <button
              type="button"
              onClick={() => setFulfillment('delivery')}
              className={`flex-1 py-2 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                fulfillment === 'delivery'
                  ? 'bg-primary-container text-white shadow-sm'
                  : 'text-warm-stone-muted hover:text-warm-off-white'
              }`}
            >
              Delivery
            </button>
            <button
              type="button"
              onClick={() => setFulfillment('takeaway')}
              className={`flex-1 py-2 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                fulfillment === 'takeaway'
                  ? 'bg-primary-container text-white shadow-sm'
                  : 'text-warm-stone-muted hover:text-warm-off-white'
              }`}
            >
              Takeaway
            </button>
          </div>

          {cart.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <span className="material-symbols-outlined text-[42px] text-warm-stone-muted/50">
                shopping_bag
              </span>
              <h3 className="font-serif text-lg font-semibold text-warm-off-white">
                Your basket is empty
              </h3>
              <p className="text-xs text-warm-stone-muted max-w-xs mx-auto">
                Explore our gourmet burgers, wood-fired pizzas, and handmade pastas to start an
                order.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/menu');
                }}
                className="px-5 py-2.5 rounded-full bg-primary-container text-white text-xs font-semibold hover:bg-[#d63333] transition-colors cursor-pointer"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="bg-charcoal-surface border border-warm-border p-4 rounded-2xl shadow-editorial-sm flex items-start gap-3"
                >
                  <DishImage
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 bg-espresso-canvas"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            item.diet === 'veg' ? 'bg-tertiary' : 'bg-primary-container'
                          }`}
                        />
                        <h3 className="font-serif text-sm font-semibold text-warm-off-white truncate">
                          {item.name}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, -item.qty)}
                        aria-label={`Remove ${item.name}`}
                        className="text-warm-stone-muted/70 hover:text-error transition-colors shrink-0 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                    <p className="text-xs text-warm-stone-muted line-clamp-1 mt-0.5">{item.note}</p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-espresso-elevated border border-warm-border">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-5 h-5 rounded-full bg-charcoal-surface border border-warm-border text-primary flex items-center justify-center cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">remove</span>
                        </button>
                        <span className="text-xs font-bold min-w-[14px] text-center text-warm-off-white tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-5 h-5 rounded-full bg-primary-container text-white flex items-center justify-center cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">add</span>
                        </button>
                      </div>
                      <span className="text-sm font-bold text-warm-off-white tabular-nums">
                        {formatINR(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {cart.length > 0 && (
            <div className="bg-charcoal-surface border border-warm-border p-4 rounded-2xl shadow-editorial-sm space-y-2">
              <form onSubmit={handleApplyPromoSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (e.g. TASTYFIRST)"
                  className="flex-1 px-3 py-2 rounded-xl bg-espresso-canvas border border-warm-border text-xs text-warm-off-white placeholder:text-warm-stone-muted/60 focus:outline-none focus:border-primary-container"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-warm-off-white text-espresso-canvas text-xs font-semibold hover:bg-warm-stone-muted transition-colors shrink-0 cursor-pointer"
                >
                  Apply
                </button>
              </form>
              {promoError && <p className="text-[11px] text-error font-medium">{promoError}</p>}
              {appliedPromo && (
                <div className="flex items-center justify-between text-xs text-tertiary font-semibold bg-tertiary/15 border border-tertiary/20 px-3 py-1.5 rounded-lg">
                  <span>Code {appliedPromo} applied (-{formatINR(discount)})</span>
                  <button type="button" onClick={removePromo} className="underline text-[11px] cursor-pointer">
                    Remove
                  </button>
                </div>
              )}
            </div>
          )}

          {cart.length > 0 && (
            <div className="space-y-2.5 text-sm pt-2 border-t border-warm-border">
              <div className="flex justify-between text-warm-stone-muted">
                <span>Subtotal</span>
                <span className="font-semibold text-warm-off-white tabular-nums">
                  {formatINR(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-warm-stone-muted">
                <span>{fulfillment === 'delivery' ? 'Delivery Fee' : 'Takeaway Packaging'}</span>
                <span className="font-semibold text-warm-off-white tabular-nums">
                  {deliveryFee === 0 ? (
                    <span className="text-tertiary font-semibold">Free</span>
                  ) : (
                    formatINR(deliveryFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-warm-stone-muted">
                <span>Estimated Taxes (7%)</span>
                <span className="font-semibold text-warm-off-white tabular-nums">
                  {formatINR(taxes)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-tertiary font-semibold">
                  <span>Promo Discount</span>
                  <span className="tabular-nums">-{formatINR(discount)}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-5 bg-charcoal-surface border-t border-warm-border space-y-3 shrink-0">
          {cart.length > 0 && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-warm-off-white">Total</span>
                <span className="font-serif text-xl font-bold text-warm-off-white tabular-nums">
                  {formatINR(total)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/checkout');
                }}
                className="w-full py-3.5 rounded-full bg-primary-container text-white text-sm font-semibold hover:bg-[#d63333] transition-colors shadow-[0_6px_18px_-4px_rgba(201,42,42,0.45)] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </>
          )}
          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                navigate('/menu');
              }}
              className="text-xs font-semibold text-warm-stone-muted hover:text-primary transition-colors cursor-pointer"
            >
              Add more items
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
};
