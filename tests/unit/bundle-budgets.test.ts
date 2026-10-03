import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

describe('Performance and Bundle Budget Enforcements', () => {
  it('enforces shared client code budget (palette-engine.js <= 6KB gzip)', () => {
    const palettePath = path.resolve('public/scripts/palette-engine.js');
    expect(fs.existsSync(palettePath), 'palette-engine.js must exist').toBe(true);

    const content = fs.readFileSync(palettePath);
    const gzipped = zlib.gzipSync(content);

    // Shared client code budget: <= 6KB gzip (6144 bytes)
    expect(gzipped.length).toBeLessThanOrEqual(6 * 1024);
  });

  it('enforces all static SVG files are optimized (< 15KB each)', () => {
    function getSvgFiles(dir: string): string[] {
      let results: string[] = [];
      if (!fs.existsSync(dir)) return results;
      const list = fs.readdirSync(dir);
      for (const file of list) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          results = results.concat(getSvgFiles(fullPath));
        } else if (file.endsWith('.svg')) {
          results.push(fullPath);
        }
      }
      return results;
    }

    const publicSvgs = getSvgFiles(path.resolve('public'));
    expect(publicSvgs.length).toBeGreaterThan(0);

    for (const svgPath of publicSvgs) {
      const stat = fs.statSync(svgPath);
      expect(
        stat.size,
        `SVG file ${path.basename(svgPath)} is ${stat.size} bytes; must be < 15KB`
      ).toBeLessThan(15 * 1024);
    }
  });

  it('verifies Speculation Rules are included in DemoShell and demolar/index', () => {
    const demoShell = fs.readFileSync(path.resolve('src/layouts/DemoShell.astro'), 'utf8');
    expect(demoShell).toContain('type="speculationrules"');
    expect(demoShell).toContain('urls');

    const hubPage = fs.readFileSync(path.resolve('src/pages/demolar/index.astro'), 'utf8');
    expect(hubPage).toContain('type="speculationrules"');
    expect(hubPage).toContain('/demolar/berber');
    expect(hubPage).toContain('/demolar/restoran');
  });

  it('verifies demo stores and client code do not access forbidden browser storage', () => {
    const demoLibDir = path.resolve('src/lib/demo');
    const files = fs.readdirSync(demoLibDir);

    for (const file of files) {
      if (!file.endsWith('.ts') && !file.endsWith('.js')) continue;
      const rawCode = fs.readFileSync(path.join(demoLibDir, file), 'utf8');
      // Strip comments before inspecting executable code
      const codeWithoutComments = rawCode.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');

      expect(codeWithoutComments.includes('localStorage'), `${file} must not reference localStorage`).toBe(false);
      expect(codeWithoutComments.includes('sessionStorage'), `${file} must not reference sessionStorage`).toBe(false);
      expect(codeWithoutComments.includes('indexedDB'), `${file} must not reference indexedDB`).toBe(false);
      expect(codeWithoutComments.includes('document.cookie'), `${file} must not reference document.cookie`).toBe(false);
    }
  });
});
