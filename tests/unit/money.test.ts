import { describe, it, expect } from 'vitest';
import { formatTRY, parseTRY } from '../../src/lib/demo/money';

describe('money.ts - Currency Formatting', () => {
  it('formats whole TRY amounts with Turkish thousands separator', () => {
    expect(formatTRY(1150)).toBe('₺1.150');
    expect(formatTRY(240)).toBe('₺240');
    expect(formatTRY(13875000)).toBe('₺13.875.000');
    expect(formatTRY(0)).toBe('₺0');
  });

  it('rounds decimal values to integer TRY', () => {
    expect(formatTRY(427425.26)).toBe('₺427.425');
    expect(formatTRY(99.6)).toBe('₺100');
  });

  it('parses formatted currency strings back to numeric value', () => {
    expect(parseTRY('₺1.150')).toBe(1150);
    expect(parseTRY('₺ 13.875.000')).toBe(13875000);
    expect(parseTRY('₺0')).toBe(0);
  });
});
