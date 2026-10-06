import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const OUT_DIR = path.resolve('scratch', 'phase4');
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

const PAGES_TO_CAPTURE = [
  { slug: 'hizmetler', path: '/hizmetler' },
  { slug: 'paketler', path: '/paketler' },
  { slug: 'demolar', path: '/demolar' },
  { slug: 'surec', path: '/surec' },
  { slug: 'hakkimizda', path: '/hakkimizda' },
  { slug: 'iletisim', path: '/iletisim' },
  { slug: 'sss', path: '/sss' },
  { slug: '404', path: '/404.html' }
];

async function run() {
  console.log('🚀 Starting Playwright capture for Phase 4 Interior Pages...');
  const server = await startServer(4398);

  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    browser = await chromium.launch({ channel: 'msedge' });
  }

  try {
    // 1. Desktop Context (1440x900)
    const contextDesktop = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1
    });
    const pageDesktop = await contextDesktop.newPage();

    // 2. Mobile Context (390x844)
    const contextMobile = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true
    });
    const pageMobile = await contextMobile.newPage();

    for (const item of PAGES_TO_CAPTURE) {
      console.log(`📸 Capturing Desktop: ${item.slug} (${item.path})...`);
      await pageDesktop.goto(`http://localhost:4398${item.path}`, { waitUntil: 'networkidle' });
      await pageDesktop.waitForTimeout(600);

      await pageDesktop.screenshot({
        path: path.join(OUT_DIR, `${item.slug}-desktop-viewport.png`),
        fullPage: false
      });

      if (['hizmetler', 'paketler', 'demolar', 'surec', 'hakkimizda', 'iletisim'].includes(item.slug)) {
        await pageDesktop.screenshot({
          path: path.join(OUT_DIR, `${item.slug}-desktop-full.png`),
          fullPage: true
        });
      }

      console.log(`📱 Capturing Mobile: ${item.slug} (${item.path})...`);
      await pageMobile.goto(`http://localhost:4398${item.path}`, { waitUntil: 'networkidle' });
      await pageMobile.waitForTimeout(600);

      await pageMobile.screenshot({
        path: path.join(OUT_DIR, `${item.slug}-mobile-viewport.png`),
        fullPage: false
      });
    }

    await contextDesktop.close();
    await contextMobile.close();

    console.log('✅ Phase 4 screenshots saved successfully to scratch/phase4/');
  } finally {
    if (browser) await browser.close();
    if (server) server.close();
  }
}

run().catch((err) => {
  console.error('❌ Capture error:', err);
  process.exit(1);
});
