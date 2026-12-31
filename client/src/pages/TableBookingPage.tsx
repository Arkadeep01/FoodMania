import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DishImage } from '../components/DishImage';
import { FLOOR_TABLES } from '../../../scripts/TastyData';
import { useAppState } from '../hooks/useAppHooks';
import { validateReservationInput } from '../../services/tastyService';
import type { FloorTable, Reservation, TableZone } from '../types';

const DINING_DATES = [
  'Wednesday, Nov 20, 2026',
  'Thursday, Nov 21, 2026',
  'Friday, Nov 22, 2026',
  'Saturday, Nov 23, 2026',
];

const LUNCH_SLOTS = ['12:00 PM', '1:00 PM', '2:00 PM'];
const DINNER_SLOTS = ['6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:15 PM', '9:00 PM'];
const OCCASIONS = ['Anniversary', 'Date Night', 'Business', 'Family Celebration'];

export const TableBookingPage: React.FC = () => {
  const { bookingDefaults, confirmReservation } = useAppState();

  const [zone, setZone] = useState<TableZone>('main');
  const [selectedTableId, setSelectedTableId] = useState<string>('W2');
  const [selectedDateIdx, setSelectedDateIdx] = useState(0);
  const [guests, setGuests] = useState(bookingDefaults.guests || 2);
  const [timeSlot, setTimeSlot] = useState(bookingDefaults.timeSlot || '7:30 PM');
  const [guestName, setGuestName] = useState('Alexander Wright');
  const [email, setEmail] = useState('alexander.wright@culinary.com');
  const [phone, setPhone] = useState('+1 (555) 382-9012');
  const [occasion, setOccasion] = useState('Anniversary');
  const [notes, setNotes] = useState('Gluten sensitivity for one guest. Quiet corner preferred.');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedRes, setConfirmedRes] = useState<Reservation | null>(null);

  const zoneTables = useMemo(() => FLOOR_TABLES.filter((t) => t.zone === zone), [zone]);

  const selectedTable: FloorTable = useMemo(() => {
    return (
      FLOOR_TABLES.find((t) => t.id === selectedTableId) ??
      zoneTables.find((t) => t.status === 'available') ??
      FLOOR_TABLES[6]
    );
  }, [selectedTableId, zoneTables]);

  const availableCount = zoneTables.filter((t) => t.status === 'available').length;

  const handleZoneChange = (newZone: TableZone) => {
    setZone(newZone);
    const firstAvail = FLOOR_TABLES.find((t) => t.zone === newZone && t.status === 'available');
    if (firstAvail) setSelectedTableId(firstAvail.id);
  };

  const handleCompleteBooking = () => {
    const err = validateReservationInput({ guestName, email, phone });
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);

    const refCode = `#TB-${Math.floor(7000 + Math.random() * 2900)}`;
    const zoneLabel =
      zone === 'main'
        ? 'Main Dining Hall & Atrium'
        : zone === 'courtyard'
          ? 'Courtyard Garden Terrace'
          : "Chef's Private Tasting Room";

    const reservation: Reservation = {
      refCode,
      tableId: selectedTable.id,
      tableLabel: selectedTable.label,
      zoneLabel,
      dateLabel: DINING_DATES[selectedDateIdx],
      timeSlot,
      guests,
      guestName: guestName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      occasion,
      notes,
      confirmedAt: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    };

    setConfirmedRes(reservation);
    confirmReservation(reservation);
  };

  const renderTableCard = (table: FloorTable, compact = false) => {
    const isSelected = selectedTable.id === table.id;
    const isAvail = table.status === 'available';

    if (!isAvail) {
      return (
        <div
          key={table.id}
          className="bg-espresso-canvas border border-warm-border rounded-xl p-2.5 opacity-60 cursor-not-allowed"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-semibold text-warm-off-white">{table.label}</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${table.status === 'occupied'
                ? 'bg-secondary/15 text-secondary border border-secondary/20'
                : 'bg-espresso-elevated text-warm-stone-muted border border-warm-border'
                }`}
            >
              {table.status === 'occupied' ? 'Occupied' : 'Reserved'}
            </span>
          </div>
          <div className="h-9 rounded-lg bg-charcoal-surface border border-warm-border flex items-center justify-center gap-1.5 text-warm-stone-muted text-xs">
            <span className="material-symbols-outlined text-[16px]">group</span>
            <span>{table.seats} Seats</span>
          </div>
        </div>
      );
    }

    if (isSelected) {
      return (
        <button
          key={table.id}
          type="button"
          onClick={() => setSelectedTableId(table.id)}
          className="bg-primary-container border border-primary/30 text-white rounded-xl p-2.5 shadow-[0_8px_24px_rgba(201,42,42,0.4)] relative overflow-hidden transform scale-[1.02] transition-all text-left w-full cursor-pointer"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-bold text-white">{table.label}</span>
            <span className="px-2 py-0.5 rounded-full bg-white text-primary-container text-[10px] font-bold uppercase tracking-wider">
              Selected
            </span>
          </div>
          <div className="h-9 rounded bg-white/15 flex items-center justify-between px-2 text-white text-xs">
            <span className="font-semibold">{table.seatRange}</span>
            <span className="material-symbols-outlined text-[16px]">verified</span>
          </div>
          {!compact && (
            <p className="text-[11px] text-white/90 mt-1.5 truncate">{table.viewLabel}</p>
          )}
        </button>
      );
    }

    return (
      <button
        key={table.id}
        type="button"
        onClick={() => setSelectedTableId(table.id)}
        className="group bg-charcoal-surface border border-warm-border hover:bg-espresso-elevated hover:border-primary/40 rounded-xl p-2.5 transition-all text-left shadow-sm w-full cursor-pointer"
      >
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-sm font-semibold text-warm-off-white group-hover:text-primary">
            {table.label}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-tertiary/15 text-tertiary border border-tertiary/20 text-[11px] font-semibold">
            Available
          </span>
        </div>
        <div className="h-9 rounded-lg bg-espresso-canvas border border-warm-border group-hover:border-primary/30 flex items-center justify-center text-warm-stone-muted text-xs font-medium transition-colors">
          {table.seats} Seats
        </div>
      </button>
    );
  };

  return (
    <div className="flex flex-col w-full pt-16 lg:pt-20 pb-24 lg:pb-16">
      {/* Top Editorial Header & Progression Tracker */}
      <section className="w-full bg-charcoal-surface/50 border-b border-warm-border px-5 lg:px-12 py-8 lg:py-10 relative overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col gap-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 text-primary text-xs font-semibold tracking-widest uppercase">
                <span className="material-symbols-outlined text-primary text-[18px]">table_bar</span>
                <span>Boutique Dining Atelier</span>
              </div>
              <h1 className="font-serif text-[32px] lg:text-[40px] font-semibold text-warm-off-white leading-tight">
                Reserve Your Culinary Experience
              </h1>
              <p className="text-base text-warm-stone-muted">
                Select your preferred ambiance, handpick your exact table from our live dining room
                floor map, and receive instant confirmation via WhatsApp.
              </p>
            </div>
            <div className="hidden lg:flex items-center gap-2 bg-charcoal-surface border border-warm-border px-4 py-2 rounded-full shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] text-xs font-semibold text-warm-off-white shrink-0 tabular-nums">
              <span className="w-2 h-2 rounded-full bg-tertiary" />
              <span>Live Floor Availability: {availableCount} Tables Free</span>
            </div>
          </div>

          {/* 3-Step Progress Indicator */}
          <div className="w-full bg-charcoal-surface border border-warm-border rounded-xl p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)]">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0 shadow-sm">
                  <span className="material-symbols-outlined text-[18px]">done</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] text-tertiary font-bold uppercase tracking-wider">
                    Step 1
                  </span>
                  <span className="text-sm font-semibold text-warm-off-white truncate">
                    Date, Time &amp; Ambiance
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 md:border-l border-warm-border md:pl-4">
                <div className="w-9 h-9 rounded-full bg-primary-container text-white flex items-center justify-center font-bold text-sm shrink-0 ring-4 ring-primary/25">
                  2
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] text-primary font-bold uppercase tracking-wider">
                    Step 2 · Current
                  </span>
                  <span className="text-sm font-semibold text-warm-off-white truncate">
                    Interactive Table Selection
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 md:border-l border-warm-border md:pl-4">
                <div className="w-9 h-9 rounded-full bg-espresso-elevated border border-warm-border text-warm-stone-muted flex items-center justify-center font-bold text-sm shrink-0">
                  3
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] text-warm-stone-muted font-medium uppercase tracking-wider">
                    Step 3
                  </span>
                  <span className="text-sm font-semibold text-warm-stone-muted truncate">
                    Guest Details &amp; Guarantee
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Dual-Column Portal */}
      <section className="max-w-7xl w-full mx-auto px-5 lg:px-12 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Floor Blueprint & Table Spotlight */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Area Selector Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 bg-charcoal-surface border border-warm-border p-1.5 rounded-full">
              <button
                type="button"
                onClick={() => handleZoneChange('main')}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${zone === 'main'
                  ? 'bg-primary-container text-white shadow-sm'
                  : 'text-warm-stone-muted hover:text-warm-off-white hover:bg-espresso-elevated'
                  }`}
              >
                Main Dining Hall &amp; Atrium
              </button>
              <button
                type="button"
                onClick={() => handleZoneChange('courtyard')}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${zone === 'courtyard'
                  ? 'bg-primary-container text-white shadow-sm'
                  : 'text-warm-stone-muted hover:text-warm-off-white hover:bg-espresso-elevated'
                  }`}
              >
                Courtyard Garden Terrace
              </button>
              <button
                type="button"
                onClick={() => handleZoneChange('private')}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${zone === 'private'
                  ? 'bg-primary-container text-white shadow-sm'
                  : 'text-warm-stone-muted hover:text-warm-off-white hover:bg-espresso-elevated'
                  }`}
              >
                Chef&apos;s Private Tasting Room
              </button>
            </div>

            {/* Blueprint Canvas */}
            <div className="bg-charcoal-surface border border-warm-border rounded-2xl p-5 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-warm-border">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[20px]">
                    architecture
                  </span>
                  <span className="text-sm font-semibold text-warm-off-white">
                    {zone === 'main'
                      ? 'Level 1 Architectural Floor Plan'
                      : zone === 'courtyard'
                        ? 'Lantern Courtyard Terrace Plan'
                        : 'Private Culinary Salon Plan'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-tertiary" />
                    <span className="text-warm-stone-muted tabular-nums">
                      Available ({availableCount})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-warm-stone-muted/50" />
                    <span className="text-warm-stone-muted">Reserved</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
                    <span className="text-warm-stone-muted">Occupied</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-primary-container ring-2 ring-primary/35" />
                    <span className="text-warm-off-white font-semibold">Selected</span>
                  </div>
                </div>
              </div>

              <div className="relative w-full rounded-xl bg-espresso-canvas border border-warm-border p-4 overflow-hidden select-none">
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage: 'radial-gradient(#5b403d 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                  }}
                />

                <div className="grid grid-cols-12 gap-2 mb-4 relative z-10">
                  <div className="col-span-8 bg-espresso-elevated border border-warm-border rounded-lg p-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-warm-stone-muted">
                      <span className="material-symbols-outlined text-primary text-[18px]">
                        skillet
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-wide truncate">
                        Open Hearth Fire &amp; Kitchen Pass
                      </span>
                    </div>
                    <span className="hidden sm:inline text-[11px] font-semibold text-secondary">
                      Service Active
                    </span>
                  </div>
                  <div className="col-span-4 bg-espresso-elevated border border-warm-border rounded-lg p-2.5 flex items-center gap-1.5 text-warm-stone-muted">
                    <span className="material-symbols-outlined text-secondary text-[18px]">
                      wine_bar
                    </span>
                    <span className="text-xs font-medium truncate">Sommelier Cellar</span>
                  </div>
                </div>

                {zone === 'main' ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 relative z-10 py-2">
                      <div className="sm:col-span-4 flex flex-col gap-3">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-warm-stone-muted/80 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px]">weekend</span>
                          Private Alcove Booths
                        </div>
                        {zoneTables
                          .filter((t) => t.section === 'booth')
                          .map((t) => renderTableCard(t, true))}

                        <div className="mt-1 bg-tertiary/10 border border-tertiary/20 rounded-xl p-2.5 flex items-center gap-2">
                          <span className="material-symbols-outlined text-tertiary text-[22px]">
                            potted_plant
                          </span>
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-tertiary">
                              Centennial Olive Tree
                            </span>
                            <span className="text-[11px] text-warm-stone-muted">
                              Acoustic Greenery Island
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="sm:col-span-4 flex flex-col gap-3">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-warm-stone-muted/80 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px]">circle</span>
                          Atrium Center
                        </div>
                        {zoneTables
                          .filter((t) => t.section === 'atrium')
                          .map((t) => renderTableCard(t, true))}
                      </div>

                      <div className="sm:col-span-4 flex flex-col gap-2.5">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-warm-stone-muted/80 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px]">wb_twilight</span>
                          Avenue Window
                        </div>
                        {zoneTables
                          .filter((t) => t.section === 'window')
                          .map((t) => renderTableCard(t, false))}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 pt-3 relative z-10">
                      {zoneTables
                        .filter((t) => t.section === 'bistro')
                        .map((t) => renderTableCard(t, true))}
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 relative z-10 py-4">
                    {zoneTables.map((t) => renderTableCard(t, false))}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-warm-border flex flex-wrap items-center justify-between gap-2 text-warm-stone-muted text-xs relative z-10">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px]">door_front</span>
                    <span>Main Vestibule &amp; Hostess Desk</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-secondary text-[18px]">
                      sensor_window
                    </span>
                    <span>Floor-to-Ceiling Thermal Glass Façade (Heirloom Blvd)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Selected Table Spotlight Panel */}
            <div className="bg-charcoal-surface border border-warm-border rounded-2xl overflow-hidden shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)]">
              <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                <div className="md:col-span-5 relative min-h-[220px]">
                  <DishImage
                    src={selectedTable.image}
                    alt={selectedTable.label}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-espresso-canvas/85 border border-warm-border backdrop-blur-md px-3 py-1 rounded-full text-warm-off-white text-xs font-semibold flex items-center gap-1 shadow-sm">
                    <span className="material-symbols-outlined text-secondary text-[15px]">
                      star
                    </span>
                    Prime Choice
                  </div>
                </div>
                <div className="md:col-span-7 p-5 flex flex-col justify-between gap-3">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-serif text-xl font-semibold text-warm-off-white">
                        {selectedTable.label} — {selectedTable.viewLabel}
                      </h3>
                      <span className="text-tertiary text-xs font-semibold bg-tertiary/15 border border-tertiary/20 px-2.5 py-0.5 rounded-full">
                        {selectedTable.acousticRating}
                      </span>
                    </div>
                    <p className="text-sm text-warm-stone-muted">{selectedTable.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 py-2.5 border-y border-warm-border text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-warm-stone-muted text-[18px]">
                        group
                      </span>
                      <span className="text-warm-off-white font-medium">
                        Capacity: {selectedTable.seatRange}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-secondary text-[18px]">
                        candle
                      </span>
                      <span className="text-warm-off-white font-medium">
                        Lighting: {selectedTable.lighting}
                      </span>
                    </div>
                  </div>

                  <div className="bg-secondary/10 border border-secondary/20 rounded-xl p-3 flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-secondary text-[20px] shrink-0">
                      restaurant
                    </span>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-secondary">
                        Chef&apos;s Table Perk Included
                      </span>
                      <span className="text-xs text-warm-stone-muted">{selectedTable.perk}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Reservation Parameters, Patron Info & Pass Preview */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Card 1: Reservation Parameters */}
            <div className="bg-charcoal-surface border border-warm-border rounded-2xl p-5 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] flex flex-col gap-4">
              <div className="flex items-center justify-between pb-2 border-b border-warm-border">
                <span className="text-base font-bold text-warm-off-white">
                  1. Reservation Parameters
                </span>
                <span className="text-xs text-primary font-semibold">
                  {selectedTable.label} Locked
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-warm-off-white">Dining Date</label>
                <div className="flex items-center justify-between bg-espresso-canvas border border-warm-border px-4 py-2.5 rounded-xl">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      calendar_today
                    </span>
                    <div className="flex flex-col min-w-0">
                      <select
                        aria-label="Select dining date"
                        value={selectedDateIdx}
                        onChange={(e) => setSelectedDateIdx(Number(e.target.value))}
                        className="bg-transparent text-sm font-semibold text-warm-off-white focus:outline-none cursor-pointer"
                      >
                        {DINING_DATES.map((d, i) => (
                          <option key={d} value={i}>
                            {d}
                          </option>
                        ))}
                      </select>
                      <span className="text-xs text-warm-stone-muted">
                        Autumn Tasting Menu In Effect
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-warm-off-white">Party Size</label>
                <div className="flex items-center justify-between bg-espresso-canvas border border-warm-border px-4 py-2.5 rounded-xl">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-warm-stone-muted text-[20px]">
                      groups
                    </span>
                    <span className="text-sm font-semibold text-warm-off-white tabular-nums">
                      {guests} {guests === 1 ? 'Guest' : 'Guests'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-espresso-elevated border border-warm-border rounded-full p-1">
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      aria-label="Decrease party size"
                      className="w-8 h-8 rounded-full bg-charcoal-surface border border-warm-border hover:bg-surface-container-high flex items-center justify-center text-warm-off-white font-bold transition-colors cursor-pointer"
                    >
                      −
                    </button>
                    <span className="text-sm px-2 text-warm-off-white font-bold tabular-nums">
                      {guests}
                    </span>
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.min(8, g + 1))}
                      aria-label="Increase party size"
                      className="w-8 h-8 rounded-full bg-charcoal-surface border border-warm-border hover:bg-surface-container-high flex items-center justify-center text-warm-off-white font-bold transition-colors cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-warm-off-white">
                    Seating Service Time
                  </label>
                  <span className="text-xs text-tertiary font-medium">Kitchen Optimal</span>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-warm-stone-muted uppercase tracking-wider">
                    Lunch Service
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {LUNCH_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`py-2 rounded-lg text-xs font-semibold transition-all tabular-nums cursor-pointer ${timeSlot === slot
                          ? 'bg-primary-container text-white shadow-sm ring-2 ring-primary/35'
                          : 'bg-espresso-canvas border border-warm-border hover:bg-espresso-elevated text-warm-off-white'
                          }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-warm-stone-muted uppercase tracking-wider">
                    Evening Gastronomy
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {DINNER_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`py-2 rounded-lg text-xs font-semibold transition-all tabular-nums cursor-pointer ${timeSlot === slot
                          ? 'bg-primary-container text-white shadow-sm ring-2 ring-primary/35'
                          : 'bg-espresso-canvas border border-warm-border hover:bg-espresso-elevated text-warm-off-white'
                          }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Patron Information */}
            <div className="bg-charcoal-surface border border-warm-border rounded-2xl p-5 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] flex flex-col gap-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-warm-border">
                <span className="text-base font-bold text-warm-off-white">2. Patron Information</span>
                <span className="text-xs text-warm-stone-muted">Step 3 Details</span>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-error-container/40 border border-error/30 text-on-error-container text-xs font-semibold"
                >
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-warm-off-white mb-1">
                  Lead Guest Name
                </label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    setFormError(null);
                  }}
                  className="w-full bg-espresso-canvas border border-warm-border rounded-xl px-4 py-2.5 text-sm text-warm-off-white focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/25 transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-warm-off-white mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setFormError(null);
                    }}
                    className="w-full bg-espresso-canvas border border-warm-border rounded-xl px-4 py-2.5 text-sm text-warm-off-white focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/25 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-warm-off-white mb-1">
                    Phone (WhatsApp Sync)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setFormError(null);
                    }}
                    className="w-full bg-espresso-canvas border border-warm-border rounded-xl px-4 py-2.5 text-sm text-warm-off-white focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/25 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-warm-off-white mb-1.5">
                  Dining Occasion
                </label>
                <div className="flex flex-wrap gap-2">
                  {OCCASIONS.map((occ) => (
                    <button
                      key={occ}
                      type="button"
                      onClick={() => setOccasion(occ)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${occasion === occ
                        ? 'bg-primary-container text-white shadow-sm'
                        : 'bg-espresso-canvas border border-warm-border hover:bg-espresso-elevated text-warm-stone-muted'
                        }`}
                    >
                      {occ}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-warm-off-white mb-1">
                  Special Culinary Dietary &amp; Seating Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-espresso-canvas border border-warm-border rounded-xl px-4 py-2 text-sm text-warm-off-white focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/25 transition-all resize-none"
                />
              </div>
            </div>

            {/* Card 3: Digital Reservation Summary & Confirm CTA */}
            <div className="bg-espresso-elevated border border-warm-border rounded-2xl p-5 shadow-[0_8px_24px_rgba(0,0,0,0.4)] flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/15 text-secondary border border-secondary/25 text-xs font-bold uppercase tracking-wider">
                  <span className="material-symbols-outlined text-[15px]">verified_user</span>
                  Guaranteed Seating · No Fee
                </span>
                <span className="text-xs text-warm-stone-muted font-mono tabular-nums">
                  {confirmedRes ? confirmedRes.refCode : 'REF: #TB-8842'}
                </span>
              </div>

              <div className="bg-charcoal-surface border border-warm-border rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between pb-2 border-b border-warm-border">
                  <div>
                    <p className="font-serif text-lg font-semibold text-warm-off-white">{guestName}</p>
                    <p className="text-xs text-warm-stone-muted">
                      {selectedTable.label} · {selectedTable.viewLabel}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-espresso-elevated border border-warm-border rounded-lg p-1.5 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full text-warm-off-white" fill="currentColor" viewBox="0 0 48 48">
                      <path d="M4 4h16v16H4V4zm4 4v8h8V8H8zm20-4h16v16H28V4zm4 4v8h8V8h-8zM4 28h16v16H4V28zm4 4v8h8v-8H8zm24 0h4v4h-4v-4zm8 0h4v4h-4v-4zm-8 8h4v4h-4v-4zm8 0h4v4h-4v-4zm-4-4h4v4h-4v-4zM10 10h4v4h-4v-4zm24 0h4v4h-4v-4zM10 34h4v4h-4v-4z" />
                    </svg>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 py-1 text-xs">
                  <div>
                    <span className="text-warm-stone-muted block">Date</span>
                    <span className="text-sm font-semibold text-warm-off-white">
                      {DINING_DATES[selectedDateIdx].split(',')[0]}
                    </span>
                  </div>
                  <div>
                    <span className="text-warm-stone-muted block">Time</span>
                    <span className="text-sm font-bold text-primary tabular-nums">{timeSlot}</span>
                  </div>
                  <div>
                    <span className="text-warm-stone-muted block">Party</span>
                    <span className="text-sm font-semibold text-warm-off-white tabular-nums">
                      {guests} Guests
                    </span>
                  </div>
                </div>

                <div className="bg-tertiary/10 border border-tertiary/20 rounded-lg p-2.5 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-tertiary-container text-on-tertiary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[16px]">chat</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold text-tertiary">
                      Direct WhatsApp Concierge Enabled
                    </span>
                    <p className="text-[11px] text-warm-stone-muted truncate">
                      Real-time table readiness alert, valet GPS pin, and direct host chat.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCompleteBooking}
                className="w-full bg-primary-container text-white py-3.5 px-6 rounded-full text-base font-bold shadow-[0_6px_18px_-4px_rgba(201,42,42,0.45)] hover:bg-[#d63333] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Complete Table Reservation</span>
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>

              <div className="flex flex-wrap items-center justify-center gap-3 text-warm-stone-muted text-xs text-center">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px] text-tertiary">
                    check_circle
                  </span>
                  Free cancellation up to 2h prior
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px] text-tertiary">
                    security
                  </span>
                  100% Floor Table Guarantee
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Confirmation Modal */}
      {confirmedRes && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setConfirmedRes(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-espresso-elevated border border-warm-border rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-[0_12px_32px_-4px_rgba(0,0,0,0.65)] space-y-4"
          >
            <div className="w-14 h-14 rounded-full bg-tertiary/15 border border-tertiary/25 text-tertiary flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[32px]">check_circle</span>
            </div>
            <div className="text-center">
              <p className="text-xs font-bold text-tertiary uppercase tracking-wider">
                Reservation Confirmed · {confirmedRes.refCode}
              </p>
              <h2 className="font-serif text-2xl font-semibold text-warm-off-white mt-1">
                We look forward to hosting you, {confirmedRes.guestName.split(' ')[0]}!
              </h2>
              <p className="text-sm text-warm-stone-muted mt-2">
                {confirmedRes.tableLabel} ({confirmedRes.zoneLabel}) is reserved for{' '}
                {confirmedRes.guests} guests on {confirmedRes.dateLabel} at {confirmedRes.timeSlot}.
              </p>
            </div>
            <div className="bg-charcoal-surface border border-warm-border rounded-xl p-3 text-xs text-warm-stone-muted space-y-1">
              <div>
                <strong className="text-warm-off-white">Occasion:</strong> {confirmedRes.occasion}
              </div>
              <div>
                <strong className="text-warm-off-white">WhatsApp Pass Sent:</strong>{' '}
                {confirmedRes.phone}
              </div>
            </div>
            <div className="flex gap-2">
              <Link
                to="/menu"
                onClick={() => setConfirmedRes(null)}
                className="flex-1 py-3 rounded-full bg-charcoal-surface border border-warm-border text-warm-off-white text-sm font-semibold text-center hover:bg-surface-container-high transition-colors"
              >
                Preview Menu
              </Link>
              <button
                type="button"
                onClick={() => setConfirmedRes(null)}
                className="flex-1 py-3 rounded-full bg-primary-container text-white text-sm font-semibold hover:bg-[#d63333] transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
