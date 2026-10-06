import { describe, it, expect, beforeEach, afterEach, afterAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

describe('Encoding Guard Canary Tests', () => {
  const canaryFilePath = path.resolve(process.cwd(), 'src', 'canary-encoding-test-temp.ts');

  function cleanup() {
    for (let i = 0; i < 5; i++) {
      if (!fs.existsSync(canaryFilePath)) break;
      try {
        fs.rmSync(canaryFilePath, { force: true });
        break;
      } catch {
        const start = Date.now();
        while (Date.now() - start < 50) {}
      }
    }
  }

  beforeEach(cleanup);
  afterEach(cleanup);
  afterAll(cleanup);

  function runEncodingCheck() {
    execSync('node scripts/check-encoding.mjs', {
      stdio: 'pipe',
      encoding: 'utf8',
    });
  }

  it('fails when mojibake sequence ("Ã§") is present in src/', () => {
    try {
      fs.writeFileSync(canaryFilePath, 'export const probe = "Ã§özüm";\n', 'utf8');
      expect(() => runEncodingCheck()).toThrow();
    } finally {
      cleanup();
    }
  });

  it('fails when BOM (EF BB BF) is prepended to a file in src/', () => {
    try {
      const bom = Buffer.from([0xEF, 0xBB, 0xBF]);
      const content = Buffer.from('export const probe = "test";\n', 'utf8');
      fs.writeFileSync(canaryFilePath, Buffer.concat([bom, content]));
      expect(() => runEncodingCheck()).toThrow();
    } finally {
      cleanup();
    }
  });

  it('fails when replacement character U+FFFD is present in src/', () => {
    try {
      fs.writeFileSync(canaryFilePath, 'export const probe = "hatalı metin \uFFFD";\n', 'utf8');
      expect(() => runEncodingCheck()).toThrow();
    } finally {
      cleanup();
    }
  });
});
