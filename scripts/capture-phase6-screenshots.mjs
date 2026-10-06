import http from 'http';
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';

const distDir = path.resolve('dist');
const outDir = path.resolve('scratch/phase6');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

function startServer(port = 4325) {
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
  'restoran',
  'kuyumcu',
  'guzellik-merkezi',
  'emlak',
  'yoresel-urunler'
];

const mobileWidths = [
  { width: 360, height: 740, label: '360px' },
  { width: 390, height: 844, label: '390px' },
  { width: 412, height: 915, label: '412px' }
];

async function capture() {
  console.log('📸 Phase 6: Mobil demo ekran görüntüleri alınıyor...');
  const server = await startServer(4325);
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });

  for (const demo of demos) {
    console.log(`\nCapturing demo: ${demo}`);
    for (const vp of mobileWidths) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        isMobile: true,
        hasTouch: true
      });
      const page = await context.newPage();
      await page.goto(`http://localhost:4325/demolar/${demo}/`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(300);

      // 1. Müşteri Görünümü (ve 56px floating toolbar)
      const custFile = path.join(outDir, `${demo}-${vp.label}-customer.png`);
      await page.screenshot({ path: custFile });
      console.log(`  ✓ ${custFile}`);

      // 2. Şekillendir Çekmecesi Açık
      const btnCust = await page.$('#btn-customize');
      if (btnCust) {
        await btnCust.click();
        await page.waitForTimeout(200);
        const drawerFile = path.join(outDir, `${demo}-${vp.label}-customize.png`);
        await page.screenshot({ path: drawerFile });
        console.log(`  ✓ ${drawerFile}`);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(150);
      }

      // 3. Panel Görünümü
      const tabPanel = await page.$('#tab-panel');
      if (tabPanel) {
        await tabPanel.click();
        await page.waitForTimeout(200);
        const panelFile = path.join(outDir, `${demo}-${vp.label}-panel.png`);
        await page.screenshot({ path: panelFile });
        console.log(`  ✓ ${panelFile}`);
      }

      await context.close();
    }
  }

  await browser.close();
  server.close();
  console.log('\n🎉 Tüm mobil ekran görüntüleri scratch/phase6/ klasörüne kaydedildi.');
}

capture().catch(err => {
  console.error(err);
  process.exit(1);
});
