import { FLOOR_TABLES, MENU_ITEMS } from '../../scripts/TastyData';
import type { CartItem, FloorTable, FulfillmentMode, MenuItem } from '../src/types';

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function calculateCartSummary(
  items: CartItem[],
  fulfillment: FulfillmentMode,
  appliedPromo: string | null
) {
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee =
    fulfillment === 'delivery' && items.length > 0 ? (subtotal >= 1000 ? 0 : 140) : 0;
  const taxes = items.length > 0 ? Number((subtotal * 0.07).toFixed(2)) : 0;
  const discount =
    appliedPromo === 'TASTYFIRST' && items.length > 0
      ? Math.min(200, subtotal)
      : appliedPromo === 'WELCOME10' && items.length > 0
        ? Number((subtotal * 0.1).toFixed(2))
        : 0;
  const total = Math.max(0, Number((subtotal + deliveryFee + taxes - discount).toFixed(2)));
  return { count, subtotal, deliveryFee, taxes, discount, total };
}

export async function fetchMenuCatalog(simulateDelayMs = 120): Promise<MenuItem[]> {
  await new Promise((resolve) => setTimeout(resolve, simulateDelayMs));
  return MENU_ITEMS;
}

export async function fetchDishById(id: string): Promise<MenuItem | null> {
  await new Promise((resolve) => setTimeout(resolve, 90));
  return MENU_ITEMS.find((item) => item.id === id) ?? null;
}

export function getRelatedDishes(item: MenuItem, limit = 3): MenuItem[] {
  const sameCategory = MENU_ITEMS.filter((m) => m.id !== item.id && m.category === item.category);
  const others = MENU_ITEMS.filter((m) => m.id !== item.id && m.category !== item.category);
  return [...sameCategory, ...others].slice(0, limit);
}

export function getTableById(id: string): FloorTable | undefined {
  return FLOOR_TABLES.find((t) => t.id === id);
}

export function generateCulinaryInsight(query: string) {
  const q = query.trim().toLowerCase();
  if (q.includes('margin') || q.includes('profit')) {
    return {
      label: 'Margin Intelligence:',
      body: 'Berry Bliss Craft Soda (88% margin) and Garlic Parmesan Fries (82% margin) lead shift profitability. Bundling them as a ₹440.00 Happy Hour pairing adds +4.2% net margin.',
      cta: 'Create Pairing Promo →',
    };
  }
  if (q.includes('sold') || q.includes('best') || q.includes('popular')) {
    return {
      label: 'Menu Velocity Insight:',
      body: 'Crispy Garlic Parmesan Fries led unit volume (92 orders) while Signature Double Truffle Burger drove ₹48,840 top-line revenue at a 4.9 guest score.',
      cta: 'Pin Fries Upsell →',
    };
  }
  return {
    label: 'Weekend Prep Forecast:',
    body: 'Projected Saturday dinner cover count: 215 guests (+22% vs Thu). Recommend +15kg Wagyu mince & +2 batches Truffle Aioli prepped by 10:00 AM tomorrow.',
    cta: 'Apply Wagyu PO →',
  };
}

export function validateReservationInput(input: {
  guestName: string;
  email: string;
  phone: string;
}): string | null {
  if (!input.guestName.trim() || input.guestName.trim().length < 2) {
    return 'Please enter the primary guest name (at least 2 characters).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return 'Please enter a valid email address for your digital pass.';
  }
  if (input.phone.replace(/\D/g, '').length < 7) {
    return 'Please enter a valid contact phone number.';
  }
  return null;
}

export function validateCheckoutInput(input: {
  fulfillment: FulfillmentMode;
  address: string;
  paymentMethod: 'card' | 'upi' | 'cod';
  upiHandle: string;
  upiVerified: boolean;
}): string | null {
  if (input.fulfillment === 'delivery' && input.address.trim().length < 8) {
    return 'Please provide a complete delivery street address.';
  }
  if (input.paymentMethod === 'upi') {
    if (!input.upiHandle.includes('@')) {
      return 'Please enter a valid UPI VPA handle (e.g. name@bank).';
    }
    if (!input.upiVerified) {
      return 'Please verify your UPI ID before placing the order.';
    }
  }
  return null;
}
