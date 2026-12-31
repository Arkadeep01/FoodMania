import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DishImage } from '../components/DishImage';
import { EmptyStateCard } from '../components/StateFeedback';
import { COURIER_AVATAR_IMAGE, TRACKING_MAP_IMAGE } from '../../../scripts/TastyData';
import { useAppState } from '../hooks/useAppHooks';

const STAGES = [
  {
    step: 1 as const,
    title: 'Order Placed',
    icon: 'check',
    desc: 'Payment verified and sent to restaurant.',
  },
  {
    step: 2 as const,
    title: 'Accepted by Kitchen',
    icon: 'check',
    desc: 'Chef Marco confirmed your curated ticket.',
  },
  {
    step: 3 as const,
    title: 'Preparing in Kitchen',
    icon: 'outdoor_grill',
    desc: 'Searing Angus patties and tossing garlic truffle fries to golden perfection.',
  },
  {
    step: 4 as const,
    title: 'Out for Delivery',
    icon: 'moped',
    desc: 'Courier David K. picked up the thermal bag and is en route.',
  },
  {
    step: 5 as const,
    title: 'Delivered',
    icon: 'sentiment_satisfied',
    desc: 'Arrived steaming hot at your doorstep.',
  },
];

export const OrderTrackingPage: React.FC = () => {
  const { orderId } = useParams<{ orderId?: string }>();
  const navigate = useNavigate();
  const { trackedOrder, ordersById, advanceOrderStage, showToast } = useAppState();

  const normalizedParam = orderId
    ? orderId.startsWith('#')
      ? orderId
      : `#${orderId}`
    : null;
  const order = normalizedParam ? ordersById[normalizedParam] ?? null : trackedOrder;

  const [mapExpanded, setMapExpanded] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { sender: 'courier', text: 'Hi! Just picked up your thermal bag from Tasty Kitchen.' },
  ]);
  const [chatInput, setChatInput] = useState('');

  if (!order) {
    return (
      <div className="w-full max-w-4xl mx-auto px-5 lg:px-10 pt-24 lg:pt-28 pb-28">
        <EmptyStateCard
          icon="local_shipping"
          title={`Order ${normalizedParam ?? ''} not found`}
          description="We could not locate a live ticket with that reference number. View your current active delivery instead."
          actionLabel="View Active Order"
          onAction={() => navigate('/track-order')}
        />
      </div>
    );
  }

  const progressPercent =
    order.stage === 1
      ? 18
      : order.stage === 2
        ? 36
        : order.stage === 3
          ? 58
          : order.stage === 4
            ? 82
            : 100;

  const chefNote =
    order.stage <= 2
      ? 'Chef Marco has queued your order on the wood-fired hearth.'
      : order.stage === 3
        ? 'Chef Marco is adding finishing touches to your order!'
        : order.stage === 4
          ? 'David K. is 1.2 miles away via Mercer St & 4th Ave.'
          : 'Order delivered! Enjoy your artisan meal.';

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages((prev) => [...prev, { sender: 'user', text: chatInput.trim() }]);
    setChatInput('');
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        { sender: 'courier', text: 'Got it, thank you! Almost at your street.' },
      ]);
    }, 600);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-5 lg:px-10 pt-24 lg:pt-28 pb-28">
      {/* Header Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-warm-stone-muted mb-1">
            <span className="text-primary font-bold uppercase tracking-wider">
              Order {order.id}
            </span>
            <span aria-hidden="true">·</span>
            <span>Placed at {order.placedAt}</span>
            <span aria-hidden="true">·</span>
            <span>{order.fulfillment === 'delivery' ? 'Express Courier' : 'Takeaway Pickup'}</span>
          </div>
          <h1 className="font-serif text-[28px] lg:text-[34px] font-semibold text-warm-off-white leading-tight">
            Live Order Tracking
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={advanceOrderStage}
            className="px-4 py-2 rounded-full bg-charcoal-surface border border-warm-border hover:bg-espresso-elevated text-warm-off-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {order.stage < 5 ? 'Simulate Next Stage' : 'Reset Demo Stage'}
          </button>
          <Link
            to="/menu"
            className="px-4 py-2 rounded-full bg-primary-container text-white text-xs font-semibold hover:bg-[#d63333] transition-colors"
          >
            Order More
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: ETA + Map + Stepper */}
        <div className="lg:col-span-7 space-y-5">
          {/* ETA Hero Card */}
          <div className="bg-charcoal-surface border border-warm-border rounded-2xl p-6 shadow-[0_8px_24px_-4px_rgba(0,0,0,0.45)] flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="text-xs text-warm-stone-muted uppercase tracking-wider font-semibold">
                  {order.stage === 5 ? 'Arrived At' : 'Estimated Arrival'}
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="font-serif text-[28px] font-semibold text-warm-off-white tabular-nums">
                    {order.etaTime}
                  </span>
                  <span className="text-sm text-primary font-bold tabular-nums">
                    ({order.stage === 5 ? 'Delivered' : `${Math.max(2, order.etaMinutes - (order.stage - 1) * 5)} mins`})
                  </span>
                </div>
              </div>
              <div className="w-12 h-12 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center text-primary shadow-sm">
                <span className="material-symbols-outlined text-[26px]">skillet</span>
              </div>
            </div>

            <div className="w-full bg-espresso-canvas border border-warm-border rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-primary-container h-full rounded-full transition-all duration-700"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex items-center gap-2.5 bg-espresso-elevated border border-warm-border px-4 py-2.5 rounded-xl">
              <span className="material-symbols-outlined material-symbols-filled text-[20px] text-primary">
                restaurant_menu
              </span>
              <p className="text-sm text-warm-stone-muted leading-snug">{chefNote}</p>
            </div>
          </div>

          {/* Interactive Map & Delivery Route */}
          <div
            className={`relative w-full rounded-2xl overflow-hidden border border-warm-border shadow-[0_4px_20px_-2px_rgba(0,0,0,0.4)] bg-charcoal-surface transition-all ${mapExpanded ? 'h-80' : 'h-60'
              }`}
          >
            <div
              className="w-full h-full bg-cover bg-center brightness-[0.82] contrast-[1.05]"
              style={{ backgroundImage: `url('${TRACKING_MAP_IMAGE}')` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso-canvas/90 via-espresso-canvas/20 to-transparent pointer-events-none" />

            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              fill="none"
              viewBox="0 0 360 224"
              preserveAspectRatio="none"
            >
              <path
                d="M 64 165 C 130 155, 175 110, 290 60"
                opacity="0.9"
                stroke="#c92a2a"
                strokeDasharray="6 6"
                strokeLinecap="round"
                strokeWidth="3.5"
              />
            </svg>

            {/* Restaurant Pin */}
            <div className="absolute left-14 bottom-12 -translate-x-1/2 flex flex-col items-center">
              <div className="px-2 py-0.5 bg-espresso-elevated border border-warm-border text-warm-off-white shadow-md rounded-full text-[10px] font-bold mb-1 flex items-center gap-1 whitespace-nowrap">
                <span className="material-symbols-outlined text-[12px] text-tertiary">store</span>
                Tasty Kitchen
              </div>
              <div className="w-7 h-7 rounded-full bg-tertiary-container text-white flex items-center justify-center shadow-md">
                <span className="material-symbols-outlined text-[16px]">soup_kitchen</span>
              </div>
            </div>

            {/* Courier Mid-Route Node */}
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-700"
              style={{
                left: order.stage >= 4 ? '65%' : '48%',
                top: order.stage >= 4 ? '40%' : '52%',
              }}
            >
              <div className="px-2.5 py-0.5 bg-primary-container text-white shadow-lg rounded-full text-[10px] font-bold tracking-tight mb-1 flex items-center gap-1 whitespace-nowrap tabular-nums">
                {order.stage === 5 ? 'Delivered' : order.stage === 4 ? '0.4 mi away' : '1.2 mi away'}
              </div>
              <div className="w-9 h-9 rounded-full bg-espresso-elevated border border-warm-border p-0.5 shadow-xl flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-primary-container flex items-center justify-center text-white">
                  <span className="material-symbols-outlined text-[20px]">two_wheeler</span>
                </div>
              </div>
            </div>

            {/* Destination Pin */}
            <div className="absolute right-12 top-10 flex flex-col items-center">
              <div className="px-2 py-0.5 bg-espresso-elevated border border-warm-border text-warm-off-white shadow-md rounded-full text-[10px] font-bold mb-1">
                Home
              </div>
              <div className="w-7 h-7 rounded-full bg-secondary-container text-white flex items-center justify-center shadow-md">
                <span className="material-symbols-outlined text-[16px]">home_pin</span>
              </div>
            </div>

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <div className="bg-espresso-elevated/95 border border-warm-border backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[16px]">
                  navigation
                </span>
                <span className="text-xs text-warm-off-white font-medium">
                  Via Mercer St &amp; 4th Ave
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMapExpanded(!mapExpanded)}
                aria-label={mapExpanded ? 'Collapse route map' : 'Expand route map'}
                className="bg-espresso-elevated/95 border border-warm-border backdrop-blur-md p-1.5 rounded-full shadow-sm text-warm-off-white hover:text-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px] block">
                  {mapExpanded ? 'fullscreen_exit' : 'fullscreen'}
                </span>
              </button>
            </div>
          </div>

          {/* 5-Stage Kitchen & Order Stepper */}
          <div className="bg-charcoal-surface border border-warm-border rounded-2xl p-6 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)]">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-warm-off-white">Kitchen &amp; Order Journey</h2>
              <span className="text-xs text-primary font-semibold tracking-wide tabular-nums">
                Stage {order.stage} of 5
              </span>
            </div>

            <div className="relative flex flex-col">
              <div className="space-y-5">
                {STAGES.map((st) => {
                  const isDone = order.stage > st.step;
                  const isActive = order.stage === st.step;
                  const isPending = order.stage < st.step;

                  return (
                    <div
                      key={st.step}
                      className={`relative flex items-start gap-4 ${isPending ? 'opacity-45' : 'opacity-100'
                        }`}
                    >
                      <div
                        className={`w-[34px] h-[34px] rounded-full flex items-center justify-center shrink-0 z-10 shadow-sm ${isDone
                          ? 'bg-tertiary-container text-on-tertiary-container'
                          : isActive
                            ? 'bg-primary-container text-white ring-4 ring-primary/25'
                            : 'bg-espresso-elevated border border-warm-border text-warm-stone-muted'
                          }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {isDone ? 'check' : st.icon}
                        </span>
                      </div>

                      <div
                        className={`flex flex-col flex-1 min-w-0 ${isActive
                          ? 'bg-espresso-elevated border border-warm-border px-4 py-2.5 rounded-xl'
                          : 'pt-0.5'
                          }`}
                      >
                        <div className="flex items-baseline justify-between gap-2 w-full">
                          <span
                            className={`text-sm font-semibold ${isActive ? 'text-primary font-bold' : 'text-warm-off-white'
                              }`}
                          >
                            {st.title}
                          </span>
                          <span className="text-xs font-medium text-warm-stone-muted tabular-nums">
                            {isDone ? 'Completed' : isActive ? 'In Progress' : `Est. ${order.etaTime}`}
                          </span>
                        </div>
                        <p className="text-xs text-warm-stone-muted mt-0.5">
                          {st.step === 5 ? `At your doorstep: ${order.address}` : st.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Courier Card + Bill Summary */}
        <div className="lg:col-span-5 space-y-5">
          {/* Delivery Partner Card */}
          <div className="bg-charcoal-surface border border-warm-border rounded-2xl p-5 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="relative w-16 h-16 rounded-full overflow-hidden shrink-0 border border-warm-border bg-espresso-canvas">
                <DishImage
                  src={COURIER_AVATAR_IMAGE}
                  alt="Delivery partner David K."
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-warm-off-white truncate">David K.</h3>
                  <span className="text-xs bg-secondary/15 text-secondary border border-secondary/20 px-2 py-0.5 rounded-full font-bold flex items-center gap-0.5 tabular-nums">
                    <span className="material-symbols-outlined material-symbols-filled text-[13px] text-secondary">
                      star
                    </span>
                    4.9
                  </span>
                </div>
                <span className="text-xs text-warm-stone-muted mt-0.5">
                  840+ successful deliveries
                </span>
                <div className="flex items-center gap-1 text-warm-stone-muted text-xs mt-1">
                  <span className="material-symbols-outlined text-[15px] text-primary">
                    electric_moped
                  </span>
                  <span>TVS Jupiter Red Scooter</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => showToast('Connecting voice call to David K. (+1 555-234-8900)...')}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-espresso-elevated border border-warm-border text-warm-off-white hover:bg-surface-container-high transition-all text-sm font-semibold cursor-pointer"
              >
                <span className="material-symbols-outlined material-symbols-filled text-[19px] text-primary">
                  call
                </span>
                <span>Call Courier</span>
              </button>
              <button
                type="button"
                onClick={() => setChatOpen(!chatOpen)}
                className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-espresso-elevated border border-warm-border text-warm-off-white hover:bg-surface-container-high transition-all text-sm font-semibold cursor-pointer"
              >
                <span className="material-symbols-outlined material-symbols-filled text-[19px] text-primary">
                  chat_bubble
                </span>
                <span>Message</span>
              </button>
            </div>

            {chatOpen && (
              <div className="bg-espresso-canvas border border-warm-border rounded-xl p-3 space-y-2.5">
                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                  {chatMessages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`text-xs px-3 py-1.5 rounded-lg max-w-[85%] ${m.sender === 'user'
                        ? 'ml-auto bg-primary-container text-white'
                        : 'bg-espresso-elevated border border-warm-border text-warm-off-white'
                        }`}
                    >
                      {m.text}
                    </div>
                  ))}
                </div>
                <form onSubmit={sendChat} className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Message David K..."
                    className="flex-1 bg-charcoal-surface border border-warm-border rounded-lg px-3 py-1.5 text-xs text-warm-off-white placeholder:text-warm-stone-muted/60 focus:outline-none focus:border-primary-container"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-primary-container text-white text-xs font-semibold hover:bg-[#d63333] cursor-pointer"
                  >
                    Send
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Bill Summary & WhatsApp Receipt */}
          <div className="bg-charcoal-surface border border-warm-border rounded-2xl p-6 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-warm-off-white">Order Summary</h2>
              <span className="text-xs text-tertiary font-bold flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">check_circle</span>
                {order.paymentLabel}
              </span>
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-2">
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-semibold text-warm-off-white">
                      {item.qty}x {item.name}
                    </span>
                    <span className="text-xs text-warm-stone-muted">{item.note}</span>
                  </div>
                  <span className="text-sm font-semibold text-warm-off-white tabular-nums shrink-0">
                    ${(item.price * item.qty).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="w-full border-t border-dashed border-warm-border my-1" />

            <div className="flex items-baseline justify-between">
              <div className="flex flex-col">
                <span className="text-sm font-bold text-warm-off-white">Total Paid</span>
                <span className="text-xs text-warm-stone-muted">
                  Includes taxes &amp; delivery fee
                </span>
              </div>
              <span className="text-xl font-bold text-primary tabular-nums">
                ${order.total.toFixed(2)}
              </span>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  showToast(`WhatsApp receipt for ${order.id} dispatched to +1 (555) 234-8900.`)
                }
                className="w-full py-3.5 px-6 rounded-full bg-[#25D366] text-white hover:brightness-105 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(37,211,102,0.25)] text-sm font-bold cursor-pointer"
              >
                <span className="material-symbols-outlined text-[19px]">chat</span>
                <span>Send Bill to WhatsApp</span>
              </button>
              <p className="text-xs text-warm-stone-muted text-center">
                Sending to registered phone{' '}
                <span className="font-semibold text-warm-off-white">+1 (555) 234-8900</span>
              </p>
            </div>

            <div className="pt-1 flex justify-center">
              <button
                type="button"
                onClick={() =>
                  showToast('Connecting you to Tasty Foods Duty Manager (+1 800 482-7893)...')
                }
                className="inline-flex items-center gap-1.5 text-primary hover:underline transition-colors py-1 px-3 rounded-full text-sm font-semibold cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">support_agent</span>
                <span>Need help with this order? Contact Restaurant</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
