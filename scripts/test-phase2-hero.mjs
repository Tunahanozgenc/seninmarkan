import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const distDir = path.resolve('dist');

async function testPhase2Hero() {
  console.log('[PHASE 2 VERIFICATION] Starting Hero Interactive Mini Demo Suite...');

  // Start static test server
  const server = http.createServer((req, res) => {
    let reqPath = decodeURI(req.url.split('?')[0]);
    if (reqPath.endsWith('/')) reqPath += 'index.html';
    let filePath = path.join(distDir, reqPath);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    if (!fs.existsSync(filePath)) filePath = path.join(distDir, '404.html');

    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath);
      const mimes = {
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css',
        '.js': 'application/javascript',
        '.svg': 'image/svg+xml',
        '.png': 'image/png',
        '.ico': 'image/x-icon'
      };
      res.writeHead(200, { 'Content-Type': mimes[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  await new Promise(r => server.listen(4326, r));

  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2
  });
  const page = await context.newPage();

  const shotsDir = path.resolve('scratch/phase2-shots');
  fs.mkdirSync(shotsDir, { recursive: true });

  try {
    await page.goto('http://localhost:4326/', { waitUntil: 'networkidle' });

    // 1. Verify Hero Elements Exist
    const heroTitle = page.locator('#hero-title');
    await heroTitle.waitFor({ state: 'visible' });
    console.log('  [OK] H1 Hero title visible on initial load.');

    const phoneFrame = page.locator('#hero-phone-frame');
    const panelFrame = page.locator('#hero-panel-frame');
    await phoneFrame.waitFor({ state: 'visible' });
    await panelFrame.waitFor({ state: 'visible' });
    console.log('  [OK] Hero phone and panel frames rendered.');

    // Check zero horizontal overflow on 390px
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    if (scrollWidth > clientWidth) {
      throw new Error(`Horizontal overflow detected! scrollWidth=${scrollWidth}, clientWidth=${clientWidth}`);
    }
    console.log('  [OK] Zero horizontal overflow on 390px mobile viewport.');

    // Capture initial mobile hero shot
    await page.screenshot({ path: path.join(shotsDir, 'hero-mobile-initial-390.png') });

    // 2. Test User Interaction: Click second service and slot
    const svcButtons = page.locator('.hero-svc-btn');
    await svcButtons.nth(1).click();
    console.log('  [OK] Clicked second service option.');

    const slotButtons = page.locator('.hero-slot-btn');
    await slotButtons.nth(2).click();
    console.log('  [OK] Clicked third slot chip.');

    // Submit request
    const submitBtn = page.locator('#hero-phone-submit');
    await submitBtn.click();
    console.log('  [OK] Clicked submit button.');

    // Verify phone success and panel new row visible
    await page.waitForTimeout(300);
    const successBox = page.locator('#hero-phone-success');
    const panelNewRow = page.locator('#hero-panel-new-row');
    const isSuccessVis = await successBox.isVisible();
    const isRowVis = await panelNewRow.isVisible();
    if (!isSuccessVis || !isRowVis) {
      throw new Error('Success notification or panel new row not visible after submission');
    }
    console.log('  [OK] Interactive flow verified: phone confirmed & panel row received.');

    // Capture mobile submitted hero shot
    await page.screenshot({ path: path.join(shotsDir, 'hero-mobile-submitted-390.png') });

    // 3. Test Sector Chip Switch
    const emlakChip = page.locator('#hero-chip-emlak');
    await emlakChip.click();
    await page.waitForTimeout(400);

    const phoneHeader = await page.locator('#hero-phone-name').textContent();
    if (!phoneHeader.includes('Çınar Gayrimenkul')) {
      throw new Error(`Sector chip switch failed: expected Çınar Gayrimenkul, got ${phoneHeader}`);
    }
    console.log('  [OK] Sector switch to Emlak verified.');

    // 4. Desktop Viewport Test
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(300);

    const desktopScrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const desktopClientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    if (desktopScrollWidth > desktopClientWidth) {
      throw new Error('Horizontal overflow on desktop 1440px');
    }
    console.log('  [OK] Desktop 1440px layout verified.');

    await page.screenshot({ path: path.join(shotsDir, 'hero-desktop-1440.png') });
    console.log('  [OK] Screenshots saved to scratch/phase2-shots/');

  } finally {
    await browser.close();
    server.close();
  }

  console.log('[PHASE 2 VERIFICATION COMPLETE] All hero requirements verified with 0 errors.\n');
}

testPhase2Hero().catch(err => {
  console.error('[PHASE 2 FAIL]', err);
  process.exit(1);
});
