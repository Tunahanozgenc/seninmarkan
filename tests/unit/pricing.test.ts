import { describe, it, expect } from 'vitest';
import {
  deriveDiscountPercent,
  calculatePackagePrice,
  calculateCartTotals
} from '../../src/lib/demo/pricing';

describe('pricing.ts - Package Discounts & Cart Derivation', () => {
  it('correctly derives discount percent from unit price, quantity and package price', () => {
    // 6 sessions at 350 TL = 2100 TL
    // If package is 1.785 TL -> discount = 15%
    expect(deriveDiscountPercent(350, 6, 1785)).toBe(15);

    // If package is 1.800 TL -> (2100 - 1800) / 2100 = 14.28% -> rounds to 14%
    expect(deriveDiscountPercent(350, 6, 1800)).toBe(14);

    // 3 sessions at 450 TL = 1350 TL
    // If package is 1.150 TL -> (1350 - 1150) / 1350 = 14.81% -> rounds to 15%
    expect(deriveDiscountPercent(450, 3, 1150)).toBe(15);
  });

  it('calculates package price correctly from target discount', () => {
    // 6 sessions at 350 TL = 2100 TL, 15% discount -> 1785 TL
    expect(calculatePackagePrice(350, 6, 15)).toBe(1785);

    // 3 sessions at 450 TL = 1350 TL, 15% discount -> 1147 TL (1350 - 203)
    expect(calculatePackagePrice(450, 3, 15)).toBe(1147);
  });

  it('calculates cart totals with recurring subscription discount', () => {
    const items = [
      { id: 'item-1', name: 'Eski Kaşar', price: 240, quantity: 1 }
    ];

    // Single one-time purchase: no discount
    const oneTime = calculateCartTotals(items, { isSubscription: false });
    expect(oneTime.subtotal).toBe(240);
    expect(oneTime.discountAmount).toBe(0);
    expect(oneTime.discountPercent).toBe(0);
    expect(oneTime.total).toBe(240);

    // Recurring subscription: 10% discount -> 24 TL discount, total 216 TL
    const sub = calculateCartTotals(items, { isSubscription: true, subscriptionDiscountPct: 10 });
    expect(sub.subtotal).toBe(240);
    expect(sub.discountAmount).toBe(24);
    expect(sub.discountPercent).toBe(10);
    expect(sub.total).toBe(216);
    expect(sub.total).toBe(sub.subtotal - sub.discountAmount + sub.shippingAmount);
  });
});
