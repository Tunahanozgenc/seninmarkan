import http from 'http';
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';

const distDir = path.resolve('dist');
const outDir = path.resolve('scratch/demo_audit');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// Simple static server for dist/
function startServer(port = 4322) {
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.webmanifest': 'application/manifest+json',
  };

  const server = http.createServer((req, res) => {
    let reqPath = decodeURI(req.url.split('?')[0]);
    if (reqPath.endsWith('/')) reqPath += 'index.html';
    let filePath = path.join(distDir, reqPath);

    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }

    if (!fs.existsSync(filePath)) {
      filePath = path.join(distDir, '404.html');
    }

    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  return new Promise((resolve) => {
    server.listen(port, () => resolve(server));
  });
}

const demos = [
  'berber',
  'guzellik-merkezi',
  'restoran',
  'emlak',
  'kuyumcu',
  'yoresel-urunler'
];

async function capture() {
  const server = await startServer(4322);
  console.log('Dist server running at http://localhost:4322');

  const browser = await chromium.launch({ headless: true, channel: 'msedge' });

  for (const slug of demos) {
    console.log(`Auditing demo: ${slug}...`);

    // 1. Desktop (1440x900)
    {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      await page.goto(`http://localhost:4322/demolar/${slug}/`, { waitUntil: 'domcontentloaded' });

      // Close guide if visible
      const guideClose = await page.$('#guide-close');
      if (guideClose) await guideClose.click().catch(() => {});

      await page.waitForTimeout(400);

      // Initial viewport
      await page.screenshot({ path: path.join(outDir, `${slug}-desktop-initial.png`) });

      // Full page
      await page.screenshot({ path: path.join(outDir, `${slug}-desktop-full.png`), fullPage: true });

      // Panel view
      const tabPanel = await page.$('#tab-panel');
      if (tabPanel) {
        await tabPanel.click();
        await page.waitForTimeout(300);
        await page.screenshot({ path: path.join(outDir, `${slug}-desktop-panel.png`) });
      }

      // Drawer view
      const tabCustomer = await page.$('#tab-customer');
      if (tabCustomer) await tabCustomer.click();
      const btnCust = await page.$('#btn-customize');
      if (btnCust) {
        await btnCust.click();
        await page.waitForTimeout(300);
        await page.screenshot({ path: path.join(outDir, `${slug}-desktop-drawer.png`) });
      }

      await context.close();
    }

    // 2. Mobile (390x844)
    {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
        isMobile: true,
        hasTouch: true
      });
      const page = await context.newPage();
      await page.goto(`http://localhost:4322/demolar/${slug}/`, { waitUntil: 'domcontentloaded' });

      // Close guide if visible
      const guideClose = await page.$('#guide-close');
      if (guideClose) await guideClose.click().catch(() => {});

      await page.waitForTimeout(400);

      // Initial viewport
      await page.screenshot({ path: path.join(outDir, `${slug}-mobile-initial.png`) });

      // Full page
      await page.screenshot({ path: path.join(outDir, `${slug}-mobile-full.png`), fullPage: true });

      // Panel view
      const tabPanel = await page.$('#tab-panel');
      if (tabPanel) {
        await tabPanel.click();
        await page.waitForTimeout(300);
        await page.screenshot({ path: path.join(outDir, `${slug}-mobile-panel.png`) });
      }

      // Drawer view
      const tabCustomer = await page.$('#tab-customer');
      if (tabCustomer) await tabCustomer.click();
      const btnCust = await page.$('#btn-customize');
      if (btnCust) {
        await btnCust.click();
        await page.waitForTimeout(300);
        await page.screenshot({ path: path.join(outDir, `${slug}-mobile-drawer.png`) });
      }

      await context.close();
    }
  }

  await browser.close();
  server.close();
  console.log('Finished capturing audit screenshots in scratch/demo_audit/');
}

capture().catch(err => {
  console.error('Audit capture failed:', err);
  process.exit(1);
});
