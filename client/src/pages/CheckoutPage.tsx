import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DishImage } from '../components/DishImage';
import { EmptyStateCard } from '../components/StateFeedback';
import { useAppState, useCartSummary } from '../hooks/useAppHooks';
import { validateCheckoutInput } from '../../services/tastyService';
import type { TrackedOrder } from '../types';

const TIME_SLOTS = [
  'Standard (25-35 mins)',
  'Today, 7:30 PM',
  'Today, 8:15 PM',
  'Today, 9:00 PM',
];

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { cart, fulfillment, setFulfillment, appliedPromo, placeOrder, showToast } = useAppState();
  const { count: totalCount, subtotal, deliveryFee, taxes, discount, total } = useCartSummary();

  const [address, setAddress] = useState(
    'Apt 4B, 742 Evergreen Terrace, Downtown Gourmet Enclave'
  );
  const [editingAddress, setEditingAddress] = useState(false);
  const [deliveryNote, setDeliveryNote] = useState('Leave at front door & ring bell');
  const [selectedSlot, setSelectedSlot] = useState(TIME_SLOTS[0]);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'cod'>('card');
  const [upiHandle, setUpiHandle] = useState('alex.culinary@okaxis');
  const [upiVerified, setUpiVerified] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);

  const handlePlaceOrder = () => {
    if (cart.length === 0 || isPlacing) return;

    const validationError = validateCheckoutInput({
      fulfillment,
      address,
      paymentMethod,
      upiHandle,
      upiVerified,
    });

    if (validationError) {
      setFormError(validationError);
      return;
    }

    setFormError(null);
    setIsPlacing(true);

    const paymentLabel =
      paymentMethod === 'card'
        ? 'Paid via Mastercard •••• 4821'
        : paymentMethod === 'upi'
          ? 'Paid via Instant UPI'
          : 'Pay on Arrival (COD)';

    const randomCode = Math.floor(8000 + Math.random() * 1999);
    const now = new Date();
    const placedAt = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const etaDate = new Date(now.getTime() + 28 * 60000);
    const etaTime = etaDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

    const newOrder: TrackedOrder = {
      id: `#TF-${randomCode}`,
      placedAt,
      etaTime,
      etaMinutes: 28,
      stage: 1,
      fulfillment,
      paymentLabel,
      address:
        fulfillment === 'delivery'
          ? address
          : 'Tasty Foods Pickup Counter · 420 Market Street',
      deliveryNote,
      items: [...cart],
      subtotal,
      deliveryFee,
      taxes,
      discount,
      total,
    };

    setTimeout(() => {
      setIsPlacing(false);
      placeOrder(newOrder);
      navigate(`/track-order/${encodeURIComponent(newOrder.id.replace('#', ''))}`);
    }, 900);
  };

  if (cart.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto px-5 lg:px-10 pt-24 lg:pt-28 pb-28">
        <EmptyStateCard
          icon="shopping_bag"
          title="Your basket is empty"
          description="Add freshly prepared burgers, wood-fired pizza, or artisan sides before heading to checkout."
          actionLabel="Explore the Menu"
          onAction={() => navigate('/menu')}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-5 lg:px-10 pt-24 lg:pt-28 pb-28">
      {/* Sub-header */}
      <div className="flex items-center justify-between pb-5">
        <div className="flex items-center gap-3">
          <Link
            to="/menu"
            aria-label="Go back to menu"
            className="w-10 h-10 rounded-full bg-charcoal-surface border border-warm-border hover:bg-espresso-elevated flex items-center justify-center text-warm-off-white transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back_ios_new</span>
          </Link>
          <div>
            <h1 className="font-serif text-[26px] font-semibold text-warm-off-white leading-tight">
              Checkout
            </h1>
            <p className="text-xs font-medium text-warm-stone-muted">
              Artisan Kitchen Direct · Kitchen Active
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-tertiary">256-bit SSL Protected</span>
      </div>

      {formError && (
        <div
          role="alert"
          className="mb-5 p-3.5 rounded-2xl bg-error-container/40 border border-error/30 text-on-error-container text-xs font-semibold flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">error</span>
          <span>{formError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-4">
          {/* 1. Fulfillment Toggle */}
          <div className="bg-charcoal-surface border border-warm-border p-1 rounded-full flex shadow-sm">
            <button
              type="button"
              onClick={() => setFulfillment('delivery')}
              className={`flex-1 py-2.5 rounded-full text-sm font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${fulfillment === 'delivery'
                ? 'bg-espresso-elevated text-warm-off-white border border-warm-border shadow-sm'
                : 'text-warm-stone-muted hover:text-warm-off-white'
                }`}
            >
              <span className="material-symbols-outlined material-symbols-filled text-[18px] text-primary">
                moped
              </span>
              <span>Delivery</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary/15 text-primary font-medium">
                25-35 min
              </span>
            </button>
            <button
              type="button"
              onClick={() => setFulfillment('takeaway')}
              className={`flex-1 py-2.5 rounded-full text-sm font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${fulfillment === 'takeaway'
                ? 'bg-espresso-elevated text-warm-off-white border border-warm-border shadow-sm'
                : 'text-warm-stone-muted hover:text-warm-off-white'
                }`}
            >
              <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
              <span>Takeaway</span>
            </button>
          </div>

          {/* 2. Delivery Address Card */}
          <div
            className={`bg-charcoal-surface border border-warm-border rounded-2xl p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] space-y-3.5 transition-opacity ${fulfillment === 'takeaway' ? 'opacity-65' : 'opacity-100'
              }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-full bg-primary/15 border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined material-symbols-filled text-primary text-[20px]">
                    home_pin
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-warm-off-white">
                      {fulfillment === 'delivery' ? 'Home · Default' : 'Bistro Express Counter'}
                    </span>
                  </div>
                  {editingAddress && fulfillment === 'delivery' ? (
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        setFormError(null);
                      }}
                      className="mt-1 w-full bg-espresso-canvas border border-warm-border rounded-lg px-3 py-1.5 text-sm text-warm-off-white focus:outline-none focus:border-primary-container"
                    />
                  ) : (
                    <p className="text-sm text-warm-stone-muted mt-0.5">
                      {fulfillment === 'delivery'
                        ? address
                        : '420 Market Street, Downtown · Valet Curbside Pickup'}
                    </p>
                  )}
                </div>
              </div>
              {fulfillment === 'delivery' && (
                <button
                  type="button"
                  onClick={() => setEditingAddress(!editingAddress)}
                  className="text-xs font-bold text-primary hover:underline shrink-0 pt-1 cursor-pointer"
                >
                  {editingAddress ? 'Save' : 'Change'}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-espresso-canvas border border-warm-border text-warm-stone-muted focus-within:border-primary-container focus-within:ring-1 focus-within:ring-primary-container/30 transition-all">
              <span className="material-symbols-outlined text-[18px] shrink-0">draw</span>
              <input
                type="text"
                value={deliveryNote}
                onChange={(e) => setDeliveryNote(e.target.value)}
                placeholder="Note: Leave at front door, ring bell..."
                className="bg-transparent w-full text-warm-off-white text-sm outline-none placeholder:text-warm-stone-muted/60"
              />
            </div>
          </div>

          {/* 3. Desired Serving Time */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-sm font-semibold text-warm-off-white flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[19px]">schedule</span>
                Desired Serving Time
              </span>
              <span className="text-xs text-tertiary flex items-center gap-0.5 font-medium">
                <span className="material-symbols-outlined text-[14px]">bolt</span> Freshly Prepped
              </span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {TIME_SLOTS.map((slot) => {
                const active = selectedSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${active
                      ? 'bg-primary-container text-white shadow-[0_4px_14px_rgba(201,42,42,0.4)]'
                      : 'bg-charcoal-surface border border-warm-border text-warm-off-white hover:bg-espresso-elevated'
                      }`}
                  >
                    {active && (
                      <span className="material-symbols-outlined material-symbols-filled text-[15px]">
                        timer
                      </span>
                    )}
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Payment Methods */}
          <div className="bg-charcoal-surface border border-warm-border rounded-2xl p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-warm-off-white">Payment Method</h2>
              <span className="text-xs font-medium text-tertiary">Instant Verification</span>
            </div>

            <div className="space-y-2.5">
              {/* Card */}
              <label
                onClick={() => {
                  setPaymentMethod('card');
                  setFormError(null);
                }}
                className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border ${paymentMethod === 'card'
                  ? 'bg-primary/10 border-primary/40'
                  : 'bg-espresso-canvas border-warm-border hover:bg-espresso-elevated/50'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment_method"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="w-4 h-4 accent-primary-container"
                  />
                  <div className="w-8 h-6 rounded bg-espresso-elevated border border-warm-border flex items-center justify-center">
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      credit_card
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-warm-off-white">
                      Mastercard •••• 4821
                    </span>
                    <span className="text-xs text-warm-stone-muted">Expires 09/27</span>
                  </div>
                </div>
                {paymentMethod === 'card' && (
                  <span className="material-symbols-outlined material-symbols-filled text-primary text-[20px]">
                    check_circle
                  </span>
                )}
              </label>

              {/* UPI */}
              <div
                onClick={() => {
                  setPaymentMethod('upi');
                  setFormError(null);
                }}
                className={`flex flex-col p-3 rounded-xl cursor-pointer transition-all border ${paymentMethod === 'upi'
                  ? 'bg-primary/10 border-primary/40'
                  : 'bg-espresso-canvas border-warm-border hover:bg-espresso-elevated/50'
                  }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment_method"
                      checked={paymentMethod === 'upi'}
                      onChange={() => setPaymentMethod('upi')}
                      className="w-4 h-4 accent-primary-container"
                    />
                    <div className="w-8 h-6 rounded bg-espresso-elevated border border-warm-border flex items-center justify-center">
                      <span className="material-symbols-outlined text-[18px] text-secondary">
                        account_balance_wallet
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-warm-off-white">Instant UPI</span>
                      <span className="text-xs text-warm-stone-muted">
                        Google Pay, PhonePe, Paytm
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-warm-stone-muted font-medium">Fast Tap</span>
                </div>
                {paymentMethod === 'upi' && (
                  <div className="mt-2.5 pt-2 flex items-center gap-2">
                    <input
                      type="text"
                      value={upiHandle}
                      onChange={(e) => {
                        setUpiHandle(e.target.value);
                        setUpiVerified(false);
                        setFormError(null);
                      }}
                      placeholder="name@okhdfcbank"
                      className="flex-1 bg-espresso-canvas border border-warm-border px-3 py-1.5 rounded-lg text-warm-off-white text-sm outline-none focus:border-primary-container"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!upiHandle.includes('@')) {
                          setFormError('Please enter a valid UPI VPA handle containing @.');
                          return;
                        }
                        setUpiVerified(true);
                        setFormError(null);
                        showToast(`UPI ID ${upiHandle} verified.`);
                      }}
                      className="px-3 py-1.5 bg-primary-container text-white rounded-lg text-xs font-semibold hover:bg-[#d63333] cursor-pointer"
                    >
                      {upiVerified ? 'Verified' : 'Verify'}
                    </button>
                  </div>
                )}
              </div>

              {/* COD */}
              <label
                onClick={() => {
                  setPaymentMethod('cod');
                  setFormError(null);
                }}
                className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border ${paymentMethod === 'cod'
                  ? 'bg-primary/10 border-primary/40'
                  : 'bg-espresso-canvas border-warm-border hover:bg-espresso-elevated/50'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment_method"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="w-4 h-4 accent-primary-container"
                  />
                  <div className="w-8 h-6 rounded bg-espresso-elevated border border-warm-border flex items-center justify-center">
                    <span className="material-symbols-outlined text-[18px] text-warm-stone-muted">
                      payments
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-warm-off-white">Pay on Arrival</span>
                    <span className="text-xs text-warm-stone-muted">
                      Cash or contactless QR reader
                    </span>
                  </div>
                </div>
                <span className="material-symbols-outlined text-warm-stone-muted text-[18px]">
                  contactless
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Basket Details & Place Order */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-charcoal-surface border border-warm-border rounded-2xl p-5 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined material-symbols-filled text-primary text-[20px]">
                  receipt_long
                </span>
                <h2 className="font-serif text-xl font-semibold text-warm-off-white">Basket Details</h2>
              </div>
              <span className="text-xs font-semibold text-warm-stone-muted tabular-nums">
                {totalCount} {totalCount === 1 ? 'Gourmet Item' : 'Gourmet Items'}
              </span>
            </div>

            <div className="space-y-3 pt-1">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <DishImage
                      src={item.image}
                      alt={item.name}
                      className="w-11 h-11 rounded-lg object-cover shrink-0 bg-espresso-canvas"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-warm-off-white truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-warm-stone-muted truncate">
                        Qty: {item.qty} · {item.note}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-warm-off-white shrink-0 tabular-nums">
                    ${(item.price * item.qty).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {appliedPromo && discount > 0 && (
              <div className="p-2.5 rounded-xl bg-tertiary/15 border border-tertiary/20 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="material-symbols-outlined material-symbols-filled text-tertiary text-[18px]">
                    loyalty
                  </span>
                  <div className="truncate text-xs text-tertiary">
                    <span className="font-bold uppercase tracking-wide">{appliedPromo}</span>
                    <span className="ml-1.5">· Welcome Gift applied</span>
                  </div>
                </div>
                <span className="text-sm font-bold text-tertiary shrink-0 tabular-nums">
                  -${discount.toFixed(2)}
                </span>
              </div>
            )}

            <div className="space-y-1.5 pt-2 border-t border-warm-border text-sm text-warm-stone-muted">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-warm-off-white font-medium tabular-nums">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Standard Courier Delivery</span>
                <span className="text-warm-off-white font-medium tabular-nums">
                  {deliveryFee === 0 ? 'FREE ($0.00)' : `$${deliveryFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Taxes &amp; Restaurant Packaging</span>
                <span className="text-warm-off-white font-medium tabular-nums">
                  ${taxes.toFixed(2)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-tertiary font-semibold">
                  <span>Voucher Savings</span>
                  <span className="tabular-nums">-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="pt-2 flex justify-between items-baseline border-t border-warm-border/60">
                <div>
                  <span className="font-serif text-lg font-bold text-warm-off-white">Total Due</span>
                  <p className="text-xs text-warm-stone-muted">Including all statutory taxes</p>
                </div>
                <span className="font-serif text-2xl text-primary font-bold tracking-tight tabular-nums">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Freshness Guarantee */}
          <div className="p-4 rounded-2xl bg-charcoal-surface border border-warm-border flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-secondary/15 border border-secondary/20 flex items-center justify-center shrink-0 text-secondary">
              <span className="material-symbols-outlined text-[22px]">verified</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-warm-off-white leading-tight">
                Freshness &amp; Temperature Guarantee
              </p>
              <p className="text-xs text-warm-stone-muted mt-0.5">
                Every dish is thermally insulated in biodegradable sugarcane packaging to arrive
                tabletop hot.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isPlacing}
            onClick={handlePlaceOrder}
            className="w-full py-4 px-6 rounded-full bg-primary-container disabled:opacity-50 text-white text-base font-bold flex items-center justify-center gap-2 shadow-[0_6px_18px_-4px_rgba(201,42,42,0.45)] active:scale-[0.98] transition-all hover:bg-[#d63333] cursor-pointer"
          >
            {isPlacing ? (
              <>
                <span className="material-symbols-outlined animate-spin text-[20px]">
                  progress_activity
                </span>
                <span>Securing Kitchen Ticket...</span>
              </>
            ) : (
              <>
                <span className="tabular-nums">Place Order · ${total.toFixed(2)}</span>
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </>
            )}
          </button>

          <p className="text-center text-xs text-warm-stone-muted/80">
            Instant order confirmation sent upon ticket approval.
          </p>
        </div>
      </div>
    </div>
  );
};
