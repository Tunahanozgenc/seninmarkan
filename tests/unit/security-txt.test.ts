import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('security.txt RFC 9116 Compliance', () => {
  const filePath = path.resolve('public/.well-known/security.txt');

  it('exists in public/.well-known/security.txt', () => {
    expect(fs.existsSync(filePath)).toBe(true);
  });

  it('conforms to RFC 9116 specifications', () => {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

    const contactLine = lines.find(l => l.startsWith('Contact:'));
    expect(contactLine).toBeDefined();
    expect(contactLine).toMatch(/^Contact:\s+https:\/\//i);

    const canonicalLine = lines.find(l => l.startsWith('Canonical:'));
    expect(canonicalLine).toBeDefined();
    expect(canonicalLine).toMatch(/^Canonical:\s+https:\/\//i);

    const expiresLine = lines.find(l => l.startsWith('Expires:'));
    expect(expiresLine).toBeDefined();
    
    const expiresValue = expiresLine!.replace(/^Expires:\s+/i, '').trim();
    const expiresDate = new Date(expiresValue);
    expect(isNaN(expiresDate.getTime())).toBe(false);

    const now = new Date();
    // Must be in the future
    expect(expiresDate.getTime()).toBeGreaterThan(now.getTime());

    // Must be <= 366 days (1 year) in the future per RFC 9116 Section 2.5.5
    const oneYearFromNow = new Date(now.getTime() + 366 * 24 * 60 * 60 * 1000);
    expect(expiresDate.getTime()).toBeLessThanOrEqual(oneYearFromNow.getTime());

    // Warning check: at least 30 days remaining
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    expect(expiresDate.getTime()).toBeGreaterThan(thirtyDaysFromNow.getTime());
  });
});
