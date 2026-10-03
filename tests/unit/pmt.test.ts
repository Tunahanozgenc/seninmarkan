import { describe, it, expect } from 'vitest';
import { calculatePMT, verifyAmortizationSchedule } from '../../src/lib/demo/pmt';

describe('pmt.ts - Loan Annuity Calculation & Cross-Validation', () => {
  it('handles zero interest rate (r = 0) edge case', () => {
    const res = calculatePMT(1200000, 0, 120);
    expect(res.monthlyPayment).toBe(10000);
    expect(res.totalPayment).toBe(1200000);
    expect(res.totalInterest).toBe(0);
  });

  it('correctly calculates PMT for reference loan: 13.875.000 ₺, 2.99% monthly, 120 months', () => {
    const res = calculatePMT(13875000, 2.99, 120);

    // Exact theoretical PMT: 427,317.49... -> rounded to 427.317
    expect(res.monthlyPayment).toBe(427317);
    expect(res.totalPayment).toBe(427317 * 120); // 51.278.040
    expect(res.totalInterest).toBe(res.totalPayment - 13875000);
  });

  it('cross-validates with iterative month-by-month amortization schedule', () => {
    const res = verifyAmortizationSchedule(13875000, 2.99, 120);
    expect(res.isAmortized).toBe(true);
    // Residual balance after 120 months should be near 0 (within 600 TL on 13.875M loan)
    expect(Math.abs(res.finalBalance)).toBeLessThan(600);
  });

  it('handles invalid or zero principal gracefully', () => {
    const res = calculatePMT(0, 2.99, 120);
    expect(res.monthlyPayment).toBe(0);
    expect(res.totalPayment).toBe(0);
  });
});
