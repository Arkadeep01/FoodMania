import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DishImage } from '../components/DishImage';
import { EmptyStateCard } from '../components/StateFeedback';
import { MENU_ITEMS } from '../../../scripts/TastyData';
import { useAppState } from '../hooks/useAppHooks';
import type { MenuItem } from '../types';

const ROUND2_CATEGORIES = [
  { id: 'all', label: 'All Dishes' },
  { id: 'starters', label: 'Starters & Sides' },
  { id: 'mains', label: 'Mains & Steaks' },
  { id: 'desserts', label: 'Desserts' },
  { id: 'beverages', label: 'Digestifs' },
];

export const TableDineInPage: React.FC = () => {
  const { tableId = '7' } = useParams<{ tableId?: string }>();
  const { table7Items, fireRoundItems, showToast } = useAppState();

  const [activeTab, setActiveTab] = useState<'live' | 'menu'>('live');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [vegOnly, setVegOnly] = useState(false);
  const [specialOnly, setSpecialOnly] = useState(false);
  const [stagedRound2, setStagedRound2] = useState<MenuItem[]>([
    MENU_ITEMS.find((i) => i.id === 'molten-lava')!,
  ]);
  const [tableNote, setTableNote] = useState('');
  const [modalMode, setModalMode] = useState<'waiter' | 'bill' | null>(null);
  const [modalConfirmMsg, setModalConfirmMsg] = useState('');

  const roundItems = table7Items;

  const round1Total = useMemo(
    () => roundItems.reduce((sum, item) => sum + item.price * item.qty, 0),
    [roundItems]
  );
  const round2Subtotal = useMemo(
    () => stagedRound2.reduce((sum, item) => sum + item.price, 0),
    [stagedRound2]
  );
  const grandTotal = round1Total + round2Subtotal;

  const dineInCatalog = useMemo(() => {
    const curatedIds = [
      'burrata-peach',
      'molten-lava',
      'polenta-crisps',
      'espresso-martini',
      'truffle-burger',
      'carbonara',
      'margherita',
      'berry-soda',
    ];
    return MENU_ITEMS.filter((item) => curatedIds.includes(item.id)).filter((item) => {
      if (vegOnly && item.diet !== 'veg') return false;
      if (specialOnly && !item.isChefSpecial) return false;
      if (categoryFilter === 'starters') {
        return item.id === 'burrata-peach' || item.id === 'polenta-crisps';
      }
      if (categoryFilter === 'mains') {
        return item.category === 'burgers' || item.category === 'pasta' || item.category === 'pizza';
      }
      if (categoryFilter === 'desserts') return item.category === 'desserts';
      if (categoryFilter === 'beverages') return item.category === 'beverages';
      return true;
    });
  }, [categoryFilter, vegOnly, specialOnly]);

  const handleAddRound2 = (item: MenuItem) => {
    setStagedRound2((prev) => [...prev, item]);
    showToast(`Staged ${item.name} for Round 2`);
  };

  const handleRemoveStaged = (idx: number) => {
    setStagedRound2((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleFireRound2 = () => {
    if (stagedRound2.length === 0) {
      setActiveTab('menu');
      return;
    }
    fireRoundItems(stagedRound2, tableNote);
    setStagedRound2([]);
    setTableNote('');
    setActiveTab('live');
  };

  const triggerModalConfirm = (msg: string) => {
    setModalConfirmMsg(msg);
    setTimeout(() => {
      setModalMode(null);
      setModalConfirmMsg('');
    }, 1800);
  };

  const maxRound = Math.max(1, ...roundItems.map((i) => i.round));

  return (
    <div className="w-full max-w-3xl mx-auto px-5 pt-24 lg:pt-28 pb-36">
      {/* Table & Host Context Banner */}
      <section className="pb-4">
        <div className="bg-charcoal-surface border border-warm-border rounded-2xl p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)]">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <span className="w-2 h-2 rounded-full bg-tertiary" />
                <span className="text-xs font-semibold text-tertiary uppercase tracking-wider">
                  Live Table Session
                </span>
              </div>
              <h1 className="font-serif text-[22px] font-semibold text-warm-off-white">
                Table {tableId}{' '}
                <span className="font-sans text-sm text-warm-stone-muted font-normal">
                  · Indoor Window
                </span>
              </h1>
              <p className="text-sm text-warm-stone-muted">
                Order #DO-4421 · Host:{' '}
                <span className="font-semibold text-warm-off-white">Matteo R.</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setModalConfirmMsg('');
                setModalMode('waiter');
              }}
              className="flex items-center gap-1.5 bg-espresso-elevated border border-warm-border hover:bg-surface-container-high text-primary px-3.5 py-2 rounded-full shadow-sm active:scale-95 transition-all text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">room_service</span>
              <span>Call Staff</span>
            </button>
          </div>

          {/* Segmented Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-espresso-canvas border border-warm-border rounded-full mt-2">
            <button
              type="button"
              onClick={() => setActiveTab('live')}
              className={`py-2 px-3 rounded-full text-center text-sm font-semibold transition-all cursor-pointer ${activeTab === 'live'
                ? 'bg-primary-container text-white shadow-sm'
                : 'text-warm-stone-muted hover:text-warm-off-white'
                }`}
            >
              Table Status ({roundItems.reduce((s, i) => s + i.qty, 0)})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className={`py-2 px-3 rounded-full text-center text-sm font-semibold transition-all cursor-pointer ${activeTab === 'menu'
                ? 'bg-primary-container text-white shadow-sm'
                : 'text-warm-stone-muted hover:text-warm-off-white'
                }`}
            >
              Add Round {maxRound + 1}
            </button>
          </div>
        </div>
      </section>

      {/* TAB 1: LIVE TABLE STATUS */}
      {activeTab === 'live' ? (
        <div className="flex flex-col space-y-4">
          {/* Cook Progress Card */}
          <div className="bg-charcoal-surface border border-warm-border rounded-2xl p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)]">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined material-symbols-filled text-secondary text-[22px]">
                  skillet
                </span>
                <h2 className="text-base font-semibold text-warm-off-white">
                  Kitchen is cooking Round {maxRound}
                </h2>
              </div>
              <span className="text-xs bg-secondary/15 text-secondary border border-secondary/20 px-2.5 py-0.5 rounded-full font-bold tabular-nums">
                ~8-10 mins left
              </span>
            </div>
            <div className="w-full bg-espresso-canvas border border-warm-border h-2 rounded-full overflow-hidden mb-2">
              <div
                className="bg-gradient-to-r from-secondary via-primary-container to-primary h-full rounded-full transition-all duration-700"
                style={{ width: '68%' }}
              />
            </div>
            <div className="flex justify-between items-center text-warm-stone-muted text-xs font-medium">
              <span>Order Sent (19:42)</span>
              <span className="text-primary font-semibold">Fire &amp; Plating</span>
              <span>At Your Table</span>
            </div>
          </div>

          {/* Active Dishes Tracking List */}
          <div className="bg-charcoal-surface border border-warm-border rounded-2xl p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)]">
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-warm-border">
              <span className="font-serif text-xl font-semibold text-warm-off-white">
                Current Table Order
              </span>
              <span className="text-xs text-warm-stone-muted tabular-nums">
                {roundItems.length} dishes ordered
              </span>
            </div>

            {roundItems.length === 0 ? (
              <EmptyStateCard
                icon="restaurant"
                title={`No fired dishes for Table ${tableId}`}
                description="Switch to Add Round to send dishes directly to the wood-fired hearth."
                actionLabel="Browse Table Menu"
                onAction={() => setActiveTab('menu')}
              />
            ) : (
              <div className="flex flex-col divide-y divide-warm-border">
                {roundItems.map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3"
                  >
                    <div className="flex gap-3 items-start min-w-0">
                      <div className="w-14 h-14 rounded-lg bg-espresso-canvas border border-warm-border overflow-hidden shrink-0">
                        <DishImage
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-warm-off-white">
                          {item.name}
                          {item.qty > 1 && (
                            <span className="text-warm-stone-muted font-normal"> × {item.qty}</span>
                          )}
                        </h3>
                        <p className="text-xs text-warm-stone-muted">
                          {item.spec} · Round {item.round}
                        </p>
                        <span className="text-xs text-primary font-bold tabular-nums">
                          ${(item.price * item.qty).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {item.status === 'preparing' ? (
                      <span className="inline-flex items-center gap-1 bg-secondary/15 text-secondary border border-secondary/20 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0">
                        <span className="material-symbols-outlined material-symbols-filled text-[14px]">
                          local_fire_department
                        </span>
                        Preparing
                      </span>
                    ) : item.status === 'ready' ? (
                      <span className="inline-flex items-center gap-1 bg-tertiary/15 text-tertiary border border-tertiary/20 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0">
                        <span className="material-symbols-outlined text-[14px]">
                          notifications_active
                        </span>
                        Ready to Serve
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-espresso-elevated border border-warm-border text-warm-stone-muted px-2.5 py-1 rounded-full text-xs font-semibold shrink-0">
                        <span className="material-symbols-outlined text-[14px]">check_circle</span>
                        Served
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Hospitality Actions */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setModalConfirmMsg('');
                setModalMode('bill');
              }}
              className="flex items-center justify-center gap-2.5 p-4 bg-charcoal-surface border border-warm-border rounded-2xl shadow-sm text-warm-off-white hover:bg-espresso-elevated active:scale-[0.98] transition-all text-left cursor-pointer"
            >
              <span className="material-symbols-outlined text-secondary text-[22px]">
                receipt_long
              </span>
              <div>
                <div className="text-sm font-semibold">Request Bill</div>
                <div className="text-xs text-warm-stone-muted">Split or pay table</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setModalConfirmMsg('');
                setModalMode('waiter');
              }}
              className="flex items-center justify-center gap-2.5 p-4 bg-charcoal-surface border border-warm-border rounded-2xl shadow-sm text-warm-off-white hover:bg-espresso-elevated active:scale-[0.98] transition-all text-left cursor-pointer"
            >
              <span className="material-symbols-outlined text-primary text-[22px]">water_drop</span>
              <div>
                <div className="text-sm font-semibold">Service Request</div>
                <div className="text-xs text-warm-stone-muted">Water, napkins, chef</div>
              </div>
            </button>
          </div>
        </div>
      ) : (
        /* TAB 2: ADD ROUND 2 */
        <div className="flex flex-col space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {ROUND2_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${categoryFilter === cat.id
                  ? 'bg-primary-container text-white'
                  : 'bg-charcoal-surface border border-warm-border text-warm-stone-muted hover:text-warm-off-white hover:bg-espresso-elevated'
                  }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-charcoal-surface border border-warm-border p-2 rounded-xl shadow-sm">
            <span className="text-xs text-warm-stone-muted pl-2 font-medium">Filter:</span>
            <button
              type="button"
              onClick={() => setVegOnly(!vegOnly)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${vegOnly
                ? 'bg-tertiary-container text-white'
                : 'text-tertiary bg-tertiary/15 border border-tertiary/20'
                }`}
            >
              <span className={`w-2 h-2 rounded-full ${vegOnly ? 'bg-white' : 'bg-tertiary'}`} />
              Vegetarian
            </button>
            <button
              type="button"
              onClick={() => setSpecialOnly(!specialOnly)}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${specialOnly
                ? 'bg-secondary-container text-white'
                : 'text-secondary bg-secondary/15 border border-secondary/20'
                }`}
            >
              <span className="material-symbols-outlined text-[14px]">star</span>
              Chef Special
            </button>
          </div>

          {dineInCatalog.length === 0 ? (
            <EmptyStateCard
              icon="restaurant_menu"
              title="No matching table dishes"
              description="Try clearing your dietary or special filter."
              actionLabel="Reset Table Filters"
              onAction={() => {
                setCategoryFilter('all');
                setVegOnly(false);
                setSpecialOnly(false);
              }}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {dineInCatalog.map((item) => (
                <div
                  key={item.id}
                  className="bg-charcoal-surface border border-warm-border rounded-2xl p-3.5 shadow-[0_4px_16px_rgba(0,0,0,0.3)] flex gap-3.5 items-center"
                >
                  <Link
                    to={`/menu/${item.id}`}
                    className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-espresso-canvas"
                  >
                    <DishImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-semibold text-secondary block mb-0.5">
                      {item.tagLabel ?? item.spiceLabel}
                    </span>
                    <Link
                      to={`/menu/${item.id}`}
                      className="font-serif text-base font-semibold text-warm-off-white hover:text-primary truncate block"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-warm-stone-muted line-clamp-1 mb-2">
                      {item.shortSpec ?? item.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold text-warm-off-white tabular-nums">
                        ${item.price.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAddRound2(item)}
                        className="px-3.5 py-1.5 rounded-full bg-espresso-elevated border border-warm-border text-warm-off-white hover:bg-primary-container hover:border-primary-container hover:text-white text-xs font-semibold transition-all active:scale-95 flex items-center gap-1 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">add</span>
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Staged Round 2 Items Preview */}
          {stagedRound2.length > 0 && (
            <div className="bg-charcoal-surface border border-warm-border rounded-2xl p-4 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-warm-off-white">
                  Staged for Round {maxRound + 1}
                </span>
                <span className="text-xs text-primary font-bold tabular-nums">
                  +${round2Subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {stagedRound2.map((item, idx) => (
                  <span
                    key={`${item.id}-${idx}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/15 border border-secondary/25 text-secondary text-xs font-semibold"
                  >
                    {item.name} (${item.price.toFixed(2)})
                    <button
                      type="button"
                      onClick={() => handleRemoveStaged(idx)}
                      aria-label={`Remove ${item.name}`}
                      className="hover:text-white cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Kitchen & Server Instruction */}
          <div className="bg-charcoal-surface border border-warm-border rounded-2xl p-4 shadow-sm">
            <label
              htmlFor="tableNote"
              className="flex items-center gap-1.5 text-sm font-semibold text-warm-off-white mb-2"
            >
              <span className="material-symbols-outlined text-secondary text-[20px]">
                edit_note
              </span>
              Kitchen &amp; Server Instruction
            </label>
            <input
              id="tableNote"
              type="text"
              value={tableNote}
              onChange={(e) => setTableNote(e.target.value)}
              placeholder="e.g. Serve dessert after 15 mins, extra napkins, allergy note"
              className="w-full p-3 rounded-xl bg-espresso-canvas border border-warm-border text-warm-off-white text-sm outline-none placeholder:text-warm-stone-muted/60 focus:border-primary-container transition-colors"
            />
          </div>
        </div>
      )}

      {/* Sticky Bottom Dine-In Action Bar */}
      <div className="fixed bottom-14 lg:bottom-0 left-0 right-0 z-30 bg-espresso-elevated/95 backdrop-blur-md px-5 py-3 shadow-[0_-6px_24px_0_rgba(0,0,0,0.45)] border-t border-warm-border">
        <div className="max-w-3xl mx-auto flex flex-col gap-2">
          {stagedRound2.length > 0 && (
            <div className="flex items-center justify-between bg-secondary/15 border border-secondary/25 px-3.5 py-1.5 rounded-full text-secondary text-xs font-semibold">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">playlist_add_check</span>
                <span>
                  {stagedRound2.length} item{stagedRound2.length > 1 ? 's' : ''} staged for Round{' '}
                  {maxRound + 1}
                </span>
              </div>
              <span className="font-bold tabular-nums">+${round2Subtotal.toFixed(2)}</span>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-xs text-warm-stone-muted">Table {tableId} Total</span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-bold text-primary tabular-nums">
                  ${grandTotal.toFixed(2)}
                </span>
                <span className="text-[11px] text-warm-stone-muted">(Inc. tax)</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setModalConfirmMsg('');
                  setModalMode('bill');
                }}
                className="px-4 py-2.5 rounded-full bg-charcoal-surface border border-warm-border text-warm-off-white hover:bg-surface-container-high text-sm font-semibold active:scale-95 transition-all cursor-pointer"
              >
                Bill
              </button>
              <button
                type="button"
                onClick={handleFireRound2}
                className="px-5 py-2.5 rounded-full bg-primary-container text-white hover:bg-[#d63333] text-sm font-semibold shadow-[0_6px_18px_-4px_rgba(201,42,42,0.45)] active:scale-95 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">send</span>
                <span>
                  {stagedRound2.length > 0 ? `Fire Round ${maxRound + 1}` : `Add Round ${maxRound + 1}`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Service / Bill Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setModalMode(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-espresso-elevated border border-warm-border w-full max-w-md rounded-t-2xl sm:rounded-2xl p-6 shadow-[0_12px_32px_-4px_rgba(0,0,0,0.65)] space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-serif text-xl font-semibold text-warm-off-white">
                {modalMode === 'bill'
                  ? `Table ${tableId} Receipt & Payment`
                  : `Call Matteo R. to Table ${tableId}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-full bg-charcoal-surface border border-warm-border flex items-center justify-center text-warm-stone-muted hover:text-warm-off-white cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {modalMode === 'waiter' ? (
              <div className="space-y-4">
                <p className="text-sm text-warm-stone-muted">
                  Need Matteo R. for quick assistance? Tap a request below:
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: 'Water Refill', icon: 'water_full', reason: 'Fresh Iced Water Refill' },
                    {
                      label: 'Cutlery / Napkins',
                      icon: 'restaurant',
                      reason: 'Extra Cutlery & Napkins',
                    },
                    { label: 'Chef Question', icon: 'help', reason: 'Question for Kitchen' },
                    {
                      label: 'Clean Table',
                      icon: 'cleaning_services',
                      reason: 'Clean Table Surface',
                    },
                  ].map((act) => (
                    <button
                      key={act.label}
                      type="button"
                      onClick={() =>
                        triggerModalConfirm(
                          `Alerted server for: "${act.reason}". Matteo will arrive at Table ${tableId} shortly.`
                        )
                      }
                      className="p-3.5 bg-charcoal-surface border border-warm-border rounded-xl text-left hover:bg-primary-container hover:border-primary-container hover:text-white transition-all group cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-primary group-hover:text-white mb-1 block">
                        {act.icon}
                      </span>
                      <div className="text-sm font-semibold">{act.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-charcoal-surface border border-warm-border p-4 rounded-xl space-y-2 text-sm">
                  <div className="flex justify-between text-warm-off-white">
                    <span>Fired Rounds (Kitchen Settled)</span>
                    <span className="font-bold tabular-nums">${round1Total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-warm-stone-muted">
                    <span>Staged Round {maxRound + 1} (Pending)</span>
                    <span className="tabular-nums">${round2Subtotal.toFixed(2)}</span>
                  </div>
                  <div className="pt-2 border-t border-warm-border flex justify-between text-base font-bold text-primary">
                    <span>Total Payable</span>
                    <span className="tabular-nums">${grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      triggerModalConfirm(
                        `Card machine requested. Matteo is carrying the POS terminal to Table ${tableId}.`
                      )
                    }
                    className="w-full py-3 rounded-full bg-primary-container hover:bg-[#d63333] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">credit_card</span>
                    Bring Card Terminal to Table {tableId}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerModalConfirm('Split bill codes generated. Sharing to your table guests.')
                    }
                    className="w-full py-3 rounded-full bg-charcoal-surface border border-warm-border hover:bg-surface-container-high text-warm-off-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">call_split</span>
                    Split Bill Evenly
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerModalConfirm('Detailed parchment receipt sent to your phone via WhatsApp.')
                    }
                    className="w-full py-2 text-center text-warm-stone-muted text-xs font-semibold hover:text-warm-off-white hover:underline cursor-pointer"
                  >
                    Send receipt link to WhatsApp
                  </button>
                </div>
              </div>
            )}

            {modalConfirmMsg && (
              <div className="p-3 bg-tertiary/15 border border-tertiary/25 text-tertiary rounded-xl text-center text-sm font-semibold">
                {modalConfirmMsg}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
