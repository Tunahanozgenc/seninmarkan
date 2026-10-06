import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

import http from 'node:http';

const OUT_DIR = path.resolve('scratch', 'phase3');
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
  console.log('🚀 Starting Playwright capture for Phase 3...');
  const server = await startServer(4399);

  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    browser = await chromium.launch({ channel: 'msedge' });
  }

  try {
    // 1. Desktop Viewport & Full Page (1440x900)
    const contextDesktop = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1
    });
    const pageDesktop = await contextDesktop.newPage();
    await pageDesktop.goto('http://localhost:4399/', { waitUntil: 'networkidle' });
    await pageDesktop.waitForTimeout(1000);

    console.log('📸 Capturing Desktop Viewport...');
    await pageDesktop.screenshot({
      path: path.join(OUT_DIR, 'home-desktop-viewport.png'),
      fullPage: false
    });

    console.log('📸 Capturing Desktop Full Page...');
    await pageDesktop.screenshot({
      path: path.join(OUT_DIR, 'home-desktop-full.png'),
      fullPage: true
    });

    // Sector chip click test: click second sector (guzellik-merkezi)
    const chip2 = pageDesktop.locator('.hero-sector-chip').nth(1);
    if (await chip2.count() > 0) {
      console.log('🖱️ Clicking sector chip 2 (Güzellik & Estetik)...');
      await chip2.click();
      await pageDesktop.waitForTimeout(800);
      await pageDesktop.screenshot({
        path: path.join(OUT_DIR, 'home-sector-switched.png'),
        fullPage: false
      });
    }

    // Scroll down to RequestJourney (#talep-yolculugu)
    const journeySec = pageDesktop.locator('#talep-yolculugu');
    if (await journeySec.count() > 0) {
      console.log('📜 Scrolling to #talep-yolculugu...');
      await journeySec.scrollIntoViewIfNeeded();
      await pageDesktop.waitForTimeout(800);
      await pageDesktop.screenshot({
        path: path.join(OUT_DIR, 'home-journey-scrolly.png'),
        fullPage: false
      });
    }

    await contextDesktop.close();

    // 2. Mobile Viewport & Full Page (390x844 - iPhone standard)
    const contextMobile = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true
    });
    const pageMobile = await contextMobile.newPage();
    await pageMobile.goto('http://localhost:4399/', { waitUntil: 'networkidle' });
    await pageMobile.waitForTimeout(1000);

    console.log('📸 Capturing Mobile Viewport...');
    await pageMobile.screenshot({
      path: path.join(OUT_DIR, 'home-mobile-viewport.png'),
      fullPage: false
    });

    console.log('📸 Capturing Mobile Full Page...');
    await pageMobile.screenshot({
      path: path.join(OUT_DIR, 'home-mobile-full.png'),
      fullPage: true
    });

    await contextMobile.close();

    console.log('✅ Phase 3 screenshots saved successfully to scratch/phase3/');
  } finally {
    if (browser) await browser.close();
    if (server) server.close();
  }
}

run().catch((err) => {
  console.error('❌ Capture error:', err);
  process.exit(1);
});
