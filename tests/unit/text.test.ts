import { describe, it, expect } from 'vitest';
import { nbspAmp, cleanLabel } from '../../src/lib/text';

describe('Text Typography Utilities', () => {
  it('replaces standard " & " with non-breaking spaces on both sides', () => {
    const input = 'Katalog & Sipariş';
    const output = nbspAmp(input);
    expect(output).toBe('Katalog\u00A0&\u00A0Sipariş');
  });

  it('handles multiple ampersands correctly', () => {
    const input = 'Berber & Kuaför & Bakım';
    const output = nbspAmp(input);
    expect(output).toBe('Berber\u00A0&\u00A0Kuaför\u00A0&\u00A0Bakım');
  });

  it('replaces conjunctions with non-breaking spaces', () => {
    const input = 'Ürünler ve Hizmetler ile Randevu';
    const output = nbspAmp(input);
    expect(output).toContain('\u00A0ve\u00A0');
    expect(output).toContain('\u00A0ile\u00A0');
  });

  it('cleanLabel trims and applies non-breaking formatting', () => {
    const input = '  Özel Teklif & Destek  ';
    const output = cleanLabel(input);
    expect(output).toBe('Özel Teklif\u00A0&\u00A0Destek');
  });

  it('normalizes &amp; entities before inserting non-breaking spaces', () => {
    const input = 'Katalog &amp; Yönetim';
    const output = nbspAmp(input);
    expect(output).toBe('Katalog\u00A0&\u00A0Yönetim');
  });

  it('handles empty or null values gracefully', () => {
    expect(nbspAmp('')).toBe('');
    expect(nbspAmp(null)).toBe('');
    expect(nbspAmp(undefined)).toBe('');
  });
});
