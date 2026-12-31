import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  INITIAL_HELD_TICKETS,
  INITIAL_KDS_TICKETS,
  INITIAL_STREAM_ORDERS,
} from '../../../scripts/operationsData';
import {
  INITIAL_TABLE7_ITEMS,
  INITIAL_TRACKED_ORDER,
  MENU_ITEMS,
} from '../../../scripts/TastyData';
import type {
  CartItem,
  DineInOrderItem,
  FulfillmentMode,
  HeldTicket,
  KdsTicket,
  KitchenItemStatus,
  MenuCategory,
  MenuItem,
  PortalStreamOrder,
  PortalTimeRange,
  Reservation,
  TrackedOrder,
} from '../types';

const INITIAL_CART: CartItem[] = [
  {
    id: MENU_ITEMS[0].id,
    name: MENU_ITEMS[0].name,
    price: MENU_ITEMS[0].price,
    qty: 1,
    diet: MENU_ITEMS[0].diet,
    note: 'Medium Rare · Extra truffle glaze',
    image: MENU_ITEMS[0].image,
  },
  {
    id: MENU_ITEMS[1].id,
    name: MENU_ITEMS[1].name,
    price: MENU_ITEMS[1].price,
    qty: 1,
    diet: MENU_ITEMS[1].diet,
    note: 'Regular · House Paprika Dip',
    image: MENU_ITEMS[1].image,
  },
];

interface AppStateContextValue {
  cart: CartItem[];
  fulfillment: FulfillmentMode;
  setFulfillment: (mode: FulfillmentMode) => void;
  appliedPromo: string | null;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  menuCategory: MenuCategory;
  setMenuCategory: (cat: MenuCategory) => void;
  addToCart: (item: MenuItem, quantity?: number) => void;
  updateCartQty: (id: string, delta: number) => void;
  applyPromo: (code: string) => void;
  removePromo: () => void;

  trackedOrder: TrackedOrder;
  ordersById: Record<string, TrackedOrder>;
  placeOrder: (order: TrackedOrder) => void;
  advanceOrderStage: () => void;

  table7Items: DineInOrderItem[];
  setTable7Items: React.Dispatch<React.SetStateAction<DineInOrderItem[]>>;
  fireRoundItems: (newItems: MenuItem[], note: string) => void;
  cycleTable7ItemStatus: (id: string, status: KitchenItemStatus) => void;

  bookingDefaults: { guests: number; timeSlot: string };
  setBookingDefaults: (defaults: { guests: number; timeSlot: string }) => void;
  reservations: Reservation[];
  confirmReservation: (res: Reservation) => void;

  heldTickets: HeldTicket[];
  setHeldTickets: React.Dispatch<React.SetStateAction<HeldTicket[]>>;
  activeTableLabel: string;
  setActiveTableLabel: (label: string) => void;
  settledTotalToday: number;
  settledOrdersCount: number;
  recordSettlement: (amount: number) => void;

  kdsTickets: KdsTicket[];
  setKdsTickets: React.Dispatch<React.SetStateAction<KdsTicket[]>>;
  kdsBumpedHistory: KdsTicket[];
  setKdsBumpedHistory: React.Dispatch<React.SetStateAction<KdsTicket[]>>;
  kdsDoneCount: number;
  setKdsDoneCount: React.Dispatch<React.SetStateAction<number>>;

  selectedStore: string;
  setSelectedStore: (store: string) => void;
  portalTimeRange: PortalTimeRange;
  setPortalTimeRange: React.Dispatch<React.SetStateAction<PortalTimeRange>>;
  streamOrders: PortalStreamOrder[];
  setStreamOrders: React.Dispatch<React.SetStateAction<PortalStreamOrder[]>>;
  kitchenPaceTarget: number;
  setKitchenPaceTarget: React.Dispatch<React.SetStateAction<number>>;

  toastMessage: string | null;
  showToast: (msg: string) => void;
  dismissToast: () => void;

  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

export const AppStateContext = createContext<AppStateContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem('tastyfoods-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage read errors
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    try {
      window.localStorage.setItem('tastyfoods-theme', theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  const setTheme = useCallback((next: 'light' | 'dark') => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART);
  const [fulfillment, setFulfillment] = useState<FulfillmentMode>('delivery');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [menuCategory, setMenuCategory] = useState<MenuCategory>('all');

  const [trackedOrder, setTrackedOrder] = useState<TrackedOrder>(INITIAL_TRACKED_ORDER);
  const [ordersById, setOrdersById] = useState<Record<string, TrackedOrder>>({
    [INITIAL_TRACKED_ORDER.id]: INITIAL_TRACKED_ORDER,
  });

  const [table7Items, setTable7Items] = useState<DineInOrderItem[]>(INITIAL_TABLE7_ITEMS);
  const [bookingDefaults, setBookingDefaults] = useState({ guests: 2, timeSlot: '7:30 PM' });
  const [reservations, setReservations] = useState<Reservation[]>([]);

  const [heldTickets, setHeldTickets] = useState<HeldTicket[]>(INITIAL_HELD_TICKETS);
  const [activeTableLabel, setActiveTableLabel] = useState('Table 07');
  const [settledTotalToday, setSettledTotalToday] = useState(59300);
  const [settledOrdersCount, setSettledOrdersCount] = useState(28);

  const [kdsTickets, setKdsTickets] = useState<KdsTicket[]>(INITIAL_KDS_TICKETS);
  const [kdsBumpedHistory, setKdsBumpedHistory] = useState<KdsTicket[]>([]);
  const [kdsDoneCount, setKdsDoneCount] = useState(38);

  const [selectedStore, setSelectedStore] = useState('Downtown Flagship');
  const [portalTimeRange, setPortalTimeRange] = useState<PortalTimeRange>('today');
  const [streamOrders, setStreamOrders] = useState<PortalStreamOrder[]>(() =>
    INITIAL_STREAM_ORDERS(
      INITIAL_TRACKED_ORDER.id,
      INITIAL_TRACKED_ORDER.total,
      INITIAL_TRACKED_ORDER.etaMinutes
    )
  );
  const [kitchenPaceTarget, setKitchenPaceTarget] = useState(14);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const addToCart = useCallback(
    (item: MenuItem, quantity = 1) => {
      setCart((prev) => {
        const existing = prev.find((c) => c.id === item.id);
        if (existing) {
          return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + quantity } : c));
        }
        return [
          ...prev,
          {
            id: item.id,
            name: item.name,
            price: item.price,
            qty: quantity,
            diet: item.diet,
            note: item.shortSpec ?? 'Prepared fresh to order',
            image: item.image,
          },
        ];
      });
      showToast(`Added ${item.shortName ?? item.name} to your basket`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  }, []);

  const applyPromo = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      setAppliedPromo(normalized);
      showToast(`Promo code ${normalized} applied to your order!`);
    },
    [showToast]
  );

  const removePromo = useCallback(() => {
    setAppliedPromo(null);
    showToast('Promo code removed.');
  }, [showToast]);

  const placeOrder = useCallback(
    (order: TrackedOrder) => {
      setTrackedOrder(order);
      setOrdersById((prev) => ({ ...prev, [order.id]: order }));
      setCart([]);
      setAppliedPromo(null);
      showToast(`Order ${order.id} placed! Tracking kitchen progress.`);
    },
    [showToast]
  );

  const advanceOrderStage = useCallback(() => {
    setTrackedOrder((prev) => {
      const nextStage = prev.stage >= 5 ? 1 : ((prev.stage + 1) as 1 | 2 | 3 | 4 | 5);
      const nextEta =
        nextStage === 1
          ? 28
          : nextStage === 2
            ? 24
            : nextStage === 3
              ? 18
              : nextStage === 4
                ? 8
                : 0;
      const updated = { ...prev, stage: nextStage, etaMinutes: nextEta };
      setOrdersById((map) => ({ ...map, [updated.id]: updated }));
      return updated;
    });
  }, []);

  const fireRoundItems = useCallback(
    (newItems: MenuItem[], note: string) => {
      if (newItems.length === 0) return;
      setTable7Items((prev) => {
        const highestRound = prev.reduce((max, item) => Math.max(max, item.round), 1);
        const nextRound = highestRound + 1;
        const grouped = new Map<string, { item: MenuItem; qty: number }>();
        for (const item of newItems) {
          const existing = grouped.get(item.id);
          if (existing) {
            existing.qty += 1;
          } else {
            grouped.set(item.id, { item, qty: 1 });
          }
        }
        const additions: DineInOrderItem[] = Array.from(grouped.values()).map(({ item, qty }) => ({
          id: `${item.id}-r${nextRound}-${Date.now()}`,
          name: item.name,
          spec: note.trim()
            ? `${item.shortSpec ?? 'Kitchen spec'} · ${note.trim()}`
            : item.shortSpec ?? 'table fresh fire',
          price: item.price,
          qty,
          status: 'preparing',
          round: nextRound,
          seat: 'Share All',
          image: item.image,
        }));
        return [...prev, ...additions];
      });
      showToast(`Fired ${newItems.length} item${newItems.length > 1 ? 's' : ''} to the kitchen for table!`);
    },
    [showToast]
  );

  const cycleTable7ItemStatus = useCallback(
    (id: string, status: KitchenItemStatus) => {
      setTable7Items((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
      showToast(`Kitchen ticket updated to ${status.toUpperCase()}`);
    },
    [showToast]
  );

  const confirmReservation = useCallback(
    (res: Reservation) => {
      setReservations((prev) => [res, ...prev]);
      showToast(`Reservation ${res.refCode} confirmed for ${res.guests} guests!`);
    },
    [showToast]
  );

  const recordSettlement = useCallback((amount: number) => {
    setSettledTotalToday((prev) => Number((prev + amount).toFixed(2)));
    setSettledOrdersCount((prev) => prev + 1);
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        cart,
        fulfillment,
        setFulfillment,
        appliedPromo,
        isCartOpen,
        setIsCartOpen,
        menuCategory,
        setMenuCategory,
        addToCart,
        updateCartQty,
        applyPromo,
        removePromo,
        trackedOrder,
        ordersById,
        placeOrder,
        advanceOrderStage,
        table7Items,
        setTable7Items,
        fireRoundItems,
        cycleTable7ItemStatus,
        bookingDefaults,
        setBookingDefaults,
        reservations,
        confirmReservation,
        heldTickets,
        setHeldTickets,
        activeTableLabel,
        setActiveTableLabel,
        settledTotalToday,
        settledOrdersCount,
        recordSettlement,
        kdsTickets,
        setKdsTickets,
        kdsBumpedHistory,
        setKdsBumpedHistory,
        kdsDoneCount,
        setKdsDoneCount,
        selectedStore,
        setSelectedStore,
        portalTimeRange,
        setPortalTimeRange,
        streamOrders,
        setStreamOrders,
        kitchenPaceTarget,
        setKitchenPaceTarget,
        toastMessage,
        showToast,
        dismissToast,
        theme,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppStateContext(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppStateContext must be used inside AppStateProvider');
  }
  return ctx;
}
