import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const OUT_DIR = path.resolve('scratch', 'phase5');
fs.mkdirSync(OUT_DIR, { recursive: true });
const DIST_DIR = path.resolve('dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2'
};

function startServer(port = 4399) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let reqPath = decodeURI(req.url.split('?')[0]);
      if (reqPath.endsWith('/')) reqPath += 'index.html';
      else if (!path.extname(reqPath)) reqPath += '/index.html';

      let filePath = path.join(DIST_DIR, reqPath);
      if (!fs.existsSync(filePath)) {
        filePath = path.join(DIST_DIR, '404.html');
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      fs.readFile(filePath, (err, content) => {
        if (err) {
          res.writeHead(500);
          res.end('Server Error');
        } else {
          res.writeHead(200, { 'Content-Type': contentType });
          res.end(content);
        }
      });
    });

    server.listen(port, () => {
      console.log(`🌐 Static server listening on http://localhost:${port}`);
      resolve(server);
    });
  });
}

async function run() {
  console.log('🚀 Starting Playwright capture for Phase 5 /teklif Wizard...');
  const server = await startServer(4399);

  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    browser = await chromium.launch({ channel: 'msedge' });
  }

  // Desktop context
  const desktopCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1
  });
  const desktopPage = await desktopCtx.newPage();

  // Mobile context (iPhone 14 / modern viewport)
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2
  });
  const mobilePage = await mobileCtx.newPage();

  // 1. Desktop Step 1
  console.log('📸 Capturing Desktop Step 1 (/teklif)...');
  await desktopPage.goto('http://localhost:4399/teklif', { waitUntil: 'networkidle' });
  await desktopPage.waitForTimeout(500);
  await desktopPage.screenshot({ path: path.join(OUT_DIR, 'teklif-desktop-step1.png'), fullPage: false });

  // 2. Select Sector Kuyumcu -> advances to Step 2
  console.log('📸 Selecting Kuyumcu & capturing Step 2...');
  const kuyumcuBtn = desktopPage.locator('[data-wz-select="sector"][data-value="kuyumcu"]');
  await kuyumcuBtn.click();
  await desktopPage.waitForTimeout(400);
  await desktopPage.screenshot({ path: path.join(OUT_DIR, 'teklif-desktop-step2.png'), fullPage: false });

  // 3. Navigate to Step 3 (Müşteri Aksiyonları)
  const renewalBtn = desktopPage.locator('[data-wz-select="existing"][data-value="renewal"]');
  await renewalBtn.click();
  await desktopPage.waitForTimeout(400);

  // Click some multi-select items in Step 3
  console.log('📸 Selecting actions & capturing Step 3 with live drawer...');
  await desktopPage.locator('[data-wz-multi="actions"][data-value="catalog"]').click();
  await desktopPage.locator('[data-wz-multi="actions"][data-value="order"]').click();
  await desktopPage.waitForTimeout(300);

  const asideBox = await desktopPage.locator('aside').boundingBox();
  console.log('📦 Aside bounding box:', asideBox);

  await desktopPage.screenshot({ path: path.join(OUT_DIR, 'teklif-desktop-step3.png'), fullPage: false });
  await desktopPage.screenshot({ path: path.join(OUT_DIR, 'teklif-desktop-step3-full.png'), fullPage: true });

  // 4. Mobile Step 1 & Drawer
  console.log('📱 Capturing Mobile Step 1...');
  await mobilePage.goto('http://localhost:4399/teklif', { waitUntil: 'networkidle' });
  await mobilePage.waitForTimeout(500);
  await mobilePage.screenshot({ path: path.join(OUT_DIR, 'teklif-mobile-step1.png'), fullPage: false });

  // Open mobile drawer
  console.log('📱 Opening Mobile Drawer...');
  await mobilePage.locator('#wz-mobile-drawer-btn').click();
  await mobilePage.waitForTimeout(300);
  await mobilePage.screenshot({ path: path.join(OUT_DIR, 'teklif-mobile-drawer.png'), fullPage: false });

  await browser.close();
  server.close();
  console.log('✅ Phase 5 /teklif screenshots saved to scratch/phase5/');
}

run().catch((err) => {
  console.error('❌ Capture error:', err);
  process.exit(1);
});
