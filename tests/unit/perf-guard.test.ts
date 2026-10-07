/**
 * SENİN MARKAN — PERF GUARD BİRİM TESTLERİ
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { isLiteMode, enableLiteMode } from '../../src/lib/perf-guard';

describe('PerfGuard Adaptif Performans Koruması', () => {
  const originalDoc = (globalThis as any).document;
  const originalWin = (globalThis as any).window;

  beforeEach(() => {
    (globalThis as any).document = undefined;
    (globalThis as any).window = undefined;
  });

  afterEach(() => {
    (globalThis as any).document = originalDoc;
    (globalThis as any).window = originalWin;
  });

  it('SSR / Node ortamında (document tanımsızken) güvenle false dönmelidir', () => {
    expect(isLiteMode()).toBe(false);
  });

  it('mock DOM ortamında enableLiteMode nitelikleri ve sınıfları atamalıdır', () => {
    const attributes: Record<string, string> = {};
    const classes = new Set<string>();
    let dispatchedEvent: any = null;

    (globalThis as any).document = {
      documentElement: {
        getAttribute: (k: string) => attributes[k] || null,
        setAttribute: (k: string, v: string) => { attributes[k] = v; },
        removeAttribute: (k: string) => { delete attributes[k]; },
        classList: {
          add: (c: string) => classes.add(c),
          remove: (c: string) => classes.delete(c),
          contains: (c: string) => classes.has(c)
        }
      }
    };

    (globalThis as any).window = {
      dispatchEvent: (e: any) => { dispatchedEvent = e; }
    };

    expect(isLiteMode()).toBe(false);

    enableLiteMode();

    expect(isLiteMode()).toBe(true);
    expect(attributes['data-lite']).toBe('true');
    expect(classes.has('lite-mode')).toBe(true);
    expect(dispatchedEvent?.type).toBe('sm:perf-lite-activated');
  });

  it('perf-guard kaynak kodu bütçe kuralına uymalıdır (gzip <= 1024 bayt)', () => {
    const filePath = path.resolve('src/lib/perf-guard.ts');
    expect(fs.existsSync(filePath)).toBe(true);

    const content = fs.readFileSync(filePath, 'utf8');
    // Yorum satırlarını ve gereksiz boşlukları kırparak minified eşdeğerini hesapla
    const stripped = content
      .replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    const gzipped = zlib.gzipSync(Buffer.from(stripped));
    // <= 1KB gzip şartı
    expect(gzipped.length).toBeLessThanOrEqual(1024);
  });
});
