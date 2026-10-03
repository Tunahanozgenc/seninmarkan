import { describe, it, expect } from 'vitest';
import { generateICS } from '../../src/lib/demo/ics';

describe('ics.ts - RFC 5545 iCalendar Generator', () => {
  it('generates standard RFC 5545 format with CRLF endings', () => {
    const ics = generateICS({
      uid: 'test-101',
      summary: 'Zirve Erkek Kuaförü Randevusu',
      description: 'Hizmet: Saç Kesimi - Usta: Ali Usta',
      location: 'Sahil Cad. No: 12',
      startIso: '2026-10-15T12:00:00Z',
      durationMinutes: 45
    });

    expect(ics).toContain('BEGIN:VCALENDAR\r\n');
    expect(ics).toContain('VERSION:2.0\r\n');
    expect(ics).toContain('BEGIN:VEVENT\r\n');
    expect(ics).toContain('UID:test-101@seninmarkan.com\r\n');
    expect(ics).toContain('SUMMARY:Zirve Erkek Kuaförü Randevusu\r\n');
    expect(ics).toContain('STATUS:CONFIRMED\r\n');
    expect(ics).toContain('END:VEVENT\r\n');
    expect(ics).toContain('END:VCALENDAR\r\n');

    // Must strictly use \r\n line breaks throughout
    const lines = ics.split('\r\n');
    expect(lines.length).toBeGreaterThan(5);
  });

  it('escapes special characters (commas, semicolons, newlines)', () => {
    const ics = generateICS({
      uid: 'test-102',
      summary: 'Bakım, Cilt & Masaj; Özel',
      description: 'Satır 1\nSatır 2, Detay; Ek',
      startIso: '2026-10-15T12:00:00Z'
    });

    expect(ics).toContain('SUMMARY:Bakım\\, Cilt & Masaj\\; Özel\r\n');
    expect(ics).toContain('DESCRIPTION:Satır 1\\nSatır 2\\, Detay\\; Ek\r\n');
  });

  it('folds lines longer than 75 octets', () => {
    const longDesc = 'A'.repeat(120);
    const ics = generateICS({
      uid: 'test-103',
      summary: 'Kısa Başlık',
      description: longDesc,
      startIso: '2026-10-15T12:00:00Z'
    });

    const lines = ics.split('\r\n');
    for (const line of lines) {
      expect(line.length).toBeLessThanOrEqual(76);
    }
  });
});
