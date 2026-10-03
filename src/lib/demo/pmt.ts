/**
 * Standard Loan Annuity (PMT) Calculation with rigorous edge cases and amortization validation.
 */

export interface LoanCalculation {
  principal: number;
  monthlyRatePct: number; // e.g. 2.99 for 2.99% monthly
  termMonths: number;
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
}

/**
 * Standard PMT Formula:
 * PMT = P * [ r * (1 + r)^n ] / [ (1 + r)^n - 1 ]
 *
 * Where:
 * - P = Loan Principal
 * - r = Monthly interest rate (decimal, e.g. 0.0299)
 * - n = Term in months
 */
export function calculatePMT(
  principal: number,
  monthlyRatePct: number,
  termMonths: number
): LoanCalculation {
  if (principal <= 0 || termMonths <= 0) {
    return {
      principal: Math.max(0, principal),
      monthlyRatePct,
      termMonths: Math.max(0, termMonths),
      monthlyPayment: 0,
      totalPayment: 0,
      totalInterest: 0
    };
  }

  const r = monthlyRatePct / 100;

  let monthly = 0;
  if (r === 0) {
    monthly = principal / termMonths;
  } else {
    const factor = Math.pow(1 + r, termMonths);
    monthly = (principal * r * factor) / (factor - 1);
  }

  const roundedMonthly = Math.round(monthly);
  const roundedTotal = roundedMonthly * termMonths;
  const roundedInterest = Math.max(0, roundedTotal - principal);

  return {
    principal,
    monthlyRatePct,
    termMonths,
    monthlyPayment: roundedMonthly,
    totalPayment: roundedTotal,
    totalInterest: roundedInterest
  };
}

/**
 * Iterative month-by-month amortization verification.
 * Cross-checks that the calculated PMT amortizes the loan to within rounding tolerance.
 */
export function verifyAmortizationSchedule(
  principal: number,
  monthlyRatePct: number,
  termMonths: number
): { finalBalance: number; isAmortized: boolean } {
  const pmt = calculatePMT(principal, monthlyRatePct, termMonths).monthlyPayment;
  const r = monthlyRatePct / 100;
  let balance = principal;

  for (let m = 1; m <= termMonths; m++) {
    const interest = balance * r;
    const principalPaid = pmt - interest;
    balance -= principalPaid;
  }

  // Final balance should be close to 0 (within compounding integer rounding tolerance)
  const isAmortized = Math.abs(balance) < termMonths * 10;
  return {
    finalBalance: Math.round(balance),
    isAmortized
  };
}
