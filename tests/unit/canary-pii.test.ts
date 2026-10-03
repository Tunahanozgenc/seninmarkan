import { describe, it, expect, beforeEach, afterEach, afterAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

describe('PII Guard Canary Tests', () => {
  const canaryFilePath = path.resolve(process.cwd(), 'src', 'canary-pii-test-temp.ts');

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

  function runPiiGuard() {
    execSync('node scripts/check-no-pii.mjs --src', {
      stdio: 'pipe',
      encoding: 'utf8',
    });
  }

  it('fails when a fake Turkish mobile phone number is added to src/', () => {
    try {
      fs.writeFileSync(canaryFilePath, 'export const fakePhone = "0532 876 54 32";\n', 'utf8');
      expect(() => runPiiGuard()).toThrow();
    } finally {
      cleanup();
    }
  });

  it('fails when an email address is added to src/', () => {
    try {
      fs.writeFileSync(canaryFilePath, 'export const fakeEmail = "test.musteri@ornekalanadi.com";\n', 'utf8');
      expect(() => runPiiGuard()).toThrow();
    } finally {
      cleanup();
    }
  });

  it('fails when a wa.me direct link is added to src/', () => {
    try {
      fs.writeFileSync(canaryFilePath, 'export const fakeWa = "https://wa.me/905321112233";\n', 'utf8');
      expect(() => runPiiGuard()).toThrow();
    } finally {
      cleanup();
    }
  });

  it('fails when a tel: link is added to src/', () => {
    try {
      fs.writeFileSync(canaryFilePath, 'export const fakeTel = "tel:05321112233";\n', 'utf8');
      expect(() => runPiiGuard()).toThrow();
    } finally {
      cleanup();
    }
  });

  it('fails when a mailto: link is added to src/', () => {
    try {
      fs.writeFileSync(canaryFilePath, 'export const fakeMailto = "mailto:destek@ornek.com";\n', 'utf8');
      expect(() => runPiiGuard()).toThrow();
    } finally {
      cleanup();
    }
  });
});
