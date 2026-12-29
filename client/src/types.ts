export type MenuCategory =
  | 'all'
  | 'burgers'
  | 'fries'
  | 'pasta'
  | 'sandwiches'
  | 'pizza'
  | 'beverages'
  | 'desserts';

export type DietType = 'veg' | 'non-veg';

export interface MenuItem {
  id: string;
  sku: string;
  name: string;
  shortName?: string;
  description: string;
  shortSpec?: string;
  category: Exclude<MenuCategory, 'all'>;
  diet: DietType;
  price: number;
  rating: number;
  prepTime: string;
  spiceLevel?: 0 | 1 | 2;
  spiceLabel?: string;
  isChefSpecial?: boolean;
  stockBadge?: string;
  tagLabel?: string;
  image: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  diet: DietType;
  note: string;
  image: string;
}

export type FulfillmentMode = 'delivery' | 'takeaway';

export interface TrackedOrder {
  id: string;
  placedAt: string;
  etaTime: string;
  etaMinutes: number;
  stage: 1 | 2 | 3 | 4 | 5;
  fulfillment: FulfillmentMode;
  paymentLabel: string;
  address: string;
  deliveryNote: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  taxes: number;
  discount: number;
  total: number;
}

export type TableZone = 'main' | 'courtyard' | 'private';
export type TableStatus = 'available' | 'reserved' | 'occupied';

export interface FloorTable {
  id: string;
  code: string;
  label: string;
  zone: TableZone;
  section: 'booth' | 'atrium' | 'window' | 'bistro';
  seats: number;
  seatRange: string;
  status: TableStatus;
  viewLabel: string;
  description: string;
  acousticRating: string;
  lighting: string;
  perk: string;
  image: string;
}

export interface Reservation {
  refCode: string;
  tableId: string;
  tableLabel: string;
  zoneLabel: string;
  dateLabel: string;
  timeSlot: string;
  guests: number;
  guestName: string;
  email: string;
  phone: string;
  occasion: string;
  notes: string;
  confirmedAt: string;
}

export type KitchenItemStatus = 'preparing' | 'ready' | 'served';

export interface DineInOrderItem {
  id: string;
  name: string;
  spec: string;
  price: number;
  qty: number;
  status: KitchenItemStatus;
  round: number;
  seat?: string;
  image: string;
}

export interface HeldTicket {
  id: string;
  table: string;
  guest: string;
  itemsCount: number;
  total: number;
  heldAt: string;
  items: DineInOrderItem[];
}

export type StationFilter = 'all' | 'grill' | 'pasta' | 'fry' | 'cold' | 'expedite';

export interface KdsLineItem {
  id: string;
  qty: number;
  name: string;
  note: string;
  station: Exclude<StationFilter, 'all'>;
  statusTag: string;
  statusTone: 'green' | 'amber' | 'red' | 'neutral';
  checked: boolean;
}

export interface KdsTicket {
  id: string;
  title: string;
  badge: string;
  badgeTone: 'neutral' | 'vip' | 'danger' | 'just-fired' | 'round2';
  timer: string;
  timerMinutes: number;
  timerTone: 'amber' | 'green' | 'red' | 'neutral';
  headerTone: 'cream' | 'sage' | 'blush' | 'neutral';
  metaLeft: string;
  metaRight: string;
  items: KdsLineItem[];
  hasDispatchChecklist?: boolean;
  hasPrintButton?: boolean;
  ctaLabel: string;
  ctaTone: 'green' | 'crimson' | 'neutral';
  justFired?: boolean;
}

export type PortalTimeRange = 'today' | '7d' | 'mtd';

export interface HourlyPoint {
  hour: string;
  revenue: number;
  benchmark: number;
  orders: number;
  isNow?: boolean;
  isForecast?: boolean;
}

export interface PortalStreamOrder {
  id: string;
  badge: string;
  badgeSub: string;
  badgeTone: string;
  status: string;
  statusTone: string;
  meta: string;
  amount: number;
  time: string;
  actionLabel: string;
  actionTone: string;
  kind: 'pass' | 'gps' | 'ticket' | 'handoff';
}

export type AuthRole = 'staff' | 'manager';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  title: string;
  role: AuthRole;
  station: string;
}
