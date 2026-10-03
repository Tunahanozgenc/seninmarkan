import { describe, it, expect } from 'vitest';
import { nextDays } from '../../src/lib/demo/dates';

describe('dates.ts - Dynamic Date Generation', () => {
  it('generates n consecutive days with correct labels', () => {
    // Fixed reference date: Wednesday 2026-10-07 12:00 UTC
    const refDate = new Date('2026-10-07T12:00:00Z');
    const days = nextDays(5, refDate, 'tr-TR');

    expect(days).toHaveLength(5);

    // Day 0: Today / Bu Akşam
    expect(days[0].isToday).toBe(true);
    expect(days[0].label).toBe('Bugün');
    expect(days[0].restaurantLabel).toBe('Bu Akşam');

    // Day 1: Tomorrow / Yarın Akşam
    expect(days[1].isTomorrow).toBe(true);
    expect(days[1].label).toBe('Yarın');
    expect(days[1].restaurantLabel).toBe('Yarın Akşam');

    // Day 2 onwards: formatted label
    expect(days[2].isToday).toBe(false);
    expect(days[2].isTomorrow).toBe(false);
    expect(days[2].label).toContain(days[2].dayShort);
  });

  it('handles month-end transitions seamlessly', () => {
    // Oct 30 -> Oct 31 -> Nov 01 -> Nov 02
    const endOfMonth = new Date('2026-10-30T10:00:00Z');
    const days = nextDays(4, endOfMonth, 'tr-TR');

    expect(days[0].iso).toBe('2026-10-30');
    expect(days[1].iso).toBe('2026-10-31');
    expect(days[2].iso).toBe('2026-11-01');
    expect(days[3].iso).toBe('2026-11-02');
  });

  it('handles year-end transitions seamlessly', () => {
    // Dec 31 -> Jan 01
    const endOfYear = new Date('2026-12-31T10:00:00Z');
    const days = nextDays(2, endOfYear, 'tr-TR');

    expect(days[0].iso).toBe('2026-12-31');
    expect(days[1].iso).toBe('2027-01-01');
  });
});
