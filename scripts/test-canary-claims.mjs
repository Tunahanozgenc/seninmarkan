import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { checkContentClaims } from './check-content-claims.mjs';

/**
 * CANARY TESTS FOR CONTENT CLAIMS LINTER
 * Proves that each prohibited pattern reliably causes the linter to fail in
 * src, data, and dist contexts, and that double-escaped HTML entities are flagged.
 */

const CANARY_DIR = path.resolve('.canary-test-tmp');

function setupTestDir() {
  if (fs.existsSync(CANARY_DIR)) {
    fs.rmSync(CANARY_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(CANARY_DIR, { recursive: true });
  fs.mkdirSync(path.join(CANARY_DIR, 'src'), { recursive: true });
  fs.mkdirSync(path.join(CANARY_DIR, 'src/data'), { recursive: true });
  fs.mkdirSync(path.join(CANARY_DIR, 'dist'), { recursive: true });
}

function cleanupTestDir() {
  if (fs.existsSync(CANARY_DIR)) {
    fs.rmSync(CANARY_DIR, { recursive: true, force: true });
  }
}

const TEST_PATTERNS = [
  { name: 'canli', text: 'Siteniz canlı olarak hizmet vermektedir.' },
  { name: 'otomatik', text: 'Talepleriniz otomatik olarak onaylanmaktadır.' },
  { name: 'dogrulanmis', text: 'Doğrulanmış konum ve iletişim bilgileri.' },
  { name: 'yayinda', text: 'Siteniz 2 gün içinde yayında olacaktır.' },
  { name: 'hizli', text: 'Hızlı Randevu alarak zamandan tasarruf edin.' },
  { name: 'aninda', text: 'Siparişiniz anında hazırlanır ve sevk edilir.' },
  { name: 'garanti', text: 'Google ilk sayfa garantisi veriyoruz.' },
  { name: 'destek-7-24', text: '7/24 kesintisiz müşteri desteği sunuyoruz.' }
];

console.log('🧪 Running Canary Tests for Claims Linter...\n');
setupTestDir();

let totalCanaryTests = 0;
let passedCanaryTests = 0;

try {
  // 1. Canary Test: SRC Context for each pattern
  for (const item of TEST_PATTERNS) {
    totalCanaryTests++;
    const testFile = path.join(CANARY_DIR, 'src', `canary-${item.name}.astro`);
    fs.writeFileSync(testFile, `<div>${item.text}</div>\n`, 'utf8');

    const violations = checkContentClaims([testFile]);
    assert(violations > 0, `Canary failed: "${item.name}" was not caught in src context!`);
    fs.unlinkSync(testFile);
    passedCanaryTests++;
    console.log(`  ✓ Canary caught [${item.name}] in src context`);
  }

  // 2. Canary Test: DATA Context for each pattern
  for (const item of TEST_PATTERNS) {
    totalCanaryTests++;
    const testFile = path.join(CANARY_DIR, 'src/data', `canary-${item.name}.ts`);
    fs.writeFileSync(testFile, `export const data = { title: "${item.text}" };\n`, 'utf8');

    const violations = checkContentClaims([testFile]);
    assert(violations > 0, `Canary failed: "${item.name}" was not caught in data context!`);
    fs.unlinkSync(testFile);
    passedCanaryTests++;
    console.log(`  ✓ Canary caught [${item.name}] in data context`);
  }

  // 3. Canary Test: DIST (Visible Text) Context for each pattern
  for (const item of TEST_PATTERNS) {
    totalCanaryTests++;
    const testFile = path.join(CANARY_DIR, 'dist', `canary-${item.name}.html`);
    fs.writeFileSync(
      testFile,
      `<!DOCTYPE html><html><head><script>const x = 1;</script></head><body><main><p>${item.text}</p></main></body></html>`,
      'utf8'
    );

    const violations = checkContentClaims([testFile]);
    assert(violations > 0, `Canary failed: "${item.name}" was not caught in dist visible text context!`);
    fs.unlinkSync(testFile);
    passedCanaryTests++;
    console.log(`  ✓ Canary caught [${item.name}] in dist visible text context`);
  }

  // 4. Canary Test: DIST (Attribute Double Escape &amp;amp;)
  {
    totalCanaryTests++;
    const testFile = path.join(CANARY_DIR, 'dist', 'canary-double-amp.html');
    fs.writeFileSync(
      testFile,
      `<!DOCTYPE html><html><body><img src="/img.webp" alt="Karat Kuyumculuk &amp;amp; Atölye"></body></html>`,
      'utf8'
    );

    const violations = checkContentClaims([testFile]);
    assert(violations > 0, 'Canary failed: double-escaped &amp;amp; in alt attribute was not caught!');
    fs.unlinkSync(testFile);
    passedCanaryTests++;
    console.log(`  ✓ Canary caught double-escaped [&amp;amp;] in DOM alt attribute`);
  }

  // 5. Canary Test: DIST (Attribute Double Escape &amp;lt;)
  {
    totalCanaryTests++;
    const testFile = path.join(CANARY_DIR, 'dist', 'canary-double-lt.html');
    fs.writeFileSync(
      testFile,
      `<!DOCTYPE html><html><body><button aria-label="Menü &amp;lt; Kapat">Kapat</button></body></html>`,
      'utf8'
    );

    const violations = checkContentClaims([testFile]);
    assert(violations > 0, 'Canary failed: double-escaped &amp;lt; in aria-label was not caught!');
    fs.unlinkSync(testFile);
    passedCanaryTests++;
    console.log(`  ✓ Canary caught double-escaped [&amp;lt;] in DOM aria-label attribute`);
  }

  console.log(`\n🎉 All ${passedCanaryTests}/${totalCanaryTests} Canary Tests PASSED successfully!`);
} finally {
  cleanupTestDir();
}
