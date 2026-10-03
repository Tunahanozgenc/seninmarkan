/**
 * Standardized TRY currency formatting across all demos.
 * Output format: "₺1.150" or "₺240"
 */
export function formatTRY(amount: number): string {
  const rounded = Math.round(amount);
  const formattedNumber = new Intl.NumberFormat('tr-TR', {
    maximumFractionDigits: 0
  }).format(rounded);
  return `₺${formattedNumber}`;
}

/**
 * Parses a TRY string back to integer number if needed
 */
export function parseTRY(str: string): number {
  const digits = str.replace(/[^\d]/g, '');
  return parseInt(digits, 10) || 0;
}
