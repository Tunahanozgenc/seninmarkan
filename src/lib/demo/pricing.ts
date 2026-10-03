/**
 * Shared pricing and package discount derivation.
 * All numbers and discounts must be mathematically verified.
 */

export interface CartItem {
  id: string;
  name: string;
  price: number; // in TRY (integer)
  quantity: number;
}

export interface CartCalculationResult {
  subtotal: number;
  discountAmount: number;
  discountPercent: number;
  shippingAmount: number;
  total: number;
}

/**
 * Derives the exact integer discount percentage given regular unit price, quantity, and package price.
 * Formula: round(100 * (1 - packagePrice / (unitPrice * quantity)))
 */
export function deriveDiscountPercent(unitPrice: number, quantity: number, packagePrice: number): number {
  const regularTotal = unitPrice * quantity;
  if (regularTotal <= 0) return 0;
  const pct = 100 * (1 - packagePrice / regularTotal);
  return Math.max(0, Math.round(pct));
}

/**
 * Derives the package price given a unit price, quantity, and target discount percentage.
 */
export function calculatePackagePrice(unitPrice: number, quantity: number, targetDiscountPct: number): number {
  const regularTotal = unitPrice * quantity;
  const discountAmt = Math.round((regularTotal * targetDiscountPct) / 100);
  return Math.max(0, regularTotal - discountAmt);
}

/**
 * Calculates cart totals with optional recurring subscription discount.
 * Ensures the displayed total strictly equals subtotal - discount + shipping.
 */
export function calculateCartTotals(
  items: CartItem[],
  options: {
    isSubscription?: boolean;
    subscriptionDiscountPct?: number;
    shippingAmount?: number;
  } = {}
): CartCalculationResult {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountPercent = options.isSubscription ? (options.subscriptionDiscountPct ?? 10) : 0;
  const discountAmount = options.isSubscription ? Math.round((subtotal * discountPercent) / 100) : 0;
  const shippingAmount = options.shippingAmount ?? 0;
  const total = Math.max(0, subtotal - discountAmount + shippingAmount);

  return {
    subtotal,
    discountAmount,
    discountPercent,
    shippingAmount,
    total
  };
}
