import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const OUT_DIR = path.resolve('scratch', 'phase6');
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

function startServer(port = 4398) {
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
  console.log('🚀 Starting Playwright capture for Phase 6 Sector Demos...');
  const server = await startServer(4398);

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

  const demos = [
    { slug: 'berber', name: 'Berber & Kuaför' },
    { slug: 'kuyumcu', name: 'Kuyumcu & Mücevher' },
    { slug: 'restoran', name: 'Restoran & Gastronomi' },
    { slug: 'yoresel-urunler', name: 'Yöresel & Şarküteri' },
    { slug: 'emlak', name: 'Emlak & Portföy' },
    { slug: 'guzellik-merkezi', name: 'Güzellik Merkezi' },
  ];

  // 1. Hub Page: /demolar
  console.log('📸 Capturing /demolar hub...');
  await desktopPage.goto('http://localhost:4398/demolar', { waitUntil: 'networkidle' });
  await desktopPage.screenshot({ path: path.join(OUT_DIR, 'hub-desktop.png') });

  await mobilePage.goto('http://localhost:4398/demolar', { waitUntil: 'networkidle' });
  await mobilePage.screenshot({ path: path.join(OUT_DIR, 'hub-mobile.png') });

  // 2. Each Sector Demo
  for (const d of demos) {
    const url = `http://localhost:4398/demolar/${d.slug}`;
    console.log(`📸 Capturing ${d.name} (${url})...`);

    // Desktop Customer View
    await desktopPage.goto(url, { waitUntil: 'networkidle' });
    await desktopPage.evaluate(() => window.scrollTo(0, 0));
    await desktopPage.waitForTimeout(300);
    await desktopPage.screenshot({ path: path.join(OUT_DIR, `${d.slug}-desktop-customer.png`) });

    // Desktop Panel View (click #tab-panel in toolbar)
    try {
      const panelTab = desktopPage.locator('#tab-panel');
      if (await panelTab.isVisible()) {
        await panelTab.click();
        await desktopPage.waitForTimeout(300);
        await desktopPage.screenshot({ path: path.join(OUT_DIR, `${d.slug}-desktop-panel.png`) });
      }
    } catch (e) {
      console.warn(`Could not switch to panel tab for ${d.slug}: ${e.message}`);
    }

    // Mobile Customer View
    await mobilePage.goto(url, { waitUntil: 'networkidle' });
    await mobilePage.evaluate(() => window.scrollTo(0, 0));
    await mobilePage.waitForTimeout(300);
    await mobilePage.screenshot({ path: path.join(OUT_DIR, `${d.slug}-mobile-customer.png`) });
  }

  console.log('✅ All Phase 6 captures completed successfully!');
  await browser.close();
  server.close();
}

run().catch((err) => {
  console.error('Capture failed:', err);
  process.exit(1);
});
