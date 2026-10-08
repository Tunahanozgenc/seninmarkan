/**
 * SENİN MARKAN — DEMO ALT ARAÇ ÇUBUĞU VE SEGMENT TAŞMA TESTİ (Phase 5A)
 *
 * Sorumluluk:
 * 320, 360, 375, 390, 412, 430px genişliklerinde ve %100, %130, %150 font ölçeklerinde:
 * 1. Demo alt araç çubuğundaki segment butonlarının ("Müşteri", "Panel", "Şekillendir", "Sıfırla")
 *    hiçbir şekilde kapsayıcı dışına taşmadığını Range rect ve clientWidth/scrollWidth ile doğrulamak.
 * 2. Etiketlerin tek satır kaldığını ve text-overflow: ellipsis ile güvende olduğunu denetlemek.
 * 3. Ekran görüntülerini scratch/phase5-shots/ dizinine kaydetmek.
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const distDir = path.resolve('dist');
const shotsDir = path.resolve('scratch/phase5-shots');
if (!fs.existsSync(shotsDir)) {
  fs.mkdirSync(shotsDir, { recursive: true });
}

const DEMO_ROUTES = [
  '/demolar/berber',
  '/demolar/restoran',
  '/demolar/kuyumcu',
  '/demolar/guzellik-merkezi',
  '/demolar/emlak',
  '/demolar/yoresel-urunler'
];

const VIEWPORTS = [320, 360, 375, 390, 412, 430];
const FONT_SCALES = [1.0, 1.3, 1.5];

async function runDemoToolbarTest() {
  console.log('[PHASE 5A] Demo Alt Araç Çubuğu ve Segment Taşma Doğrulaması Başlatılıyor...');

  // Statik sunucu
  const server = http.createServer((req, res) => {
    let reqPath = decodeURI(req.url.split('?')[0]);
    if (reqPath.endsWith('/')) reqPath += 'index.html';
    else if (!path.extname(reqPath)) reqPath += '/index.html';
    let clean = reqPath.replace(/^\/+/, '');
    let filePath = path.join(distDir, clean);
    if (!fs.existsSync(filePath)) filePath = path.join(distDir, '404.html');

    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();
      const mimes = {
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css; charset=utf-8',
        '.js': 'application/javascript; charset=utf-8',
        '.svg': 'image/svg+xml',
        '.png': 'image/png',
        '.webp': 'image/webp',
        '.avif': 'image/avif',
        '.ico': 'image/x-icon',
        '.woff2': 'font/woff2',
        '.webmanifest': 'application/manifest+json'
      };
      const data = fs.readFileSync(filePath);
      res.writeHead(200, {
        'Content-Type': mimes[ext] || 'application/octet-stream',
        'Content-Length': data.length
      });
      res.end(data);
    } else {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;

  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    browser = await chromium.launch({ channel: 'msedge' });
  }

  let totalViolations = 0;
  let testCount = 0;

  for (const width of VIEWPORTS) {
    for (const scale of FONT_SCALES) {
      const context = await browser.newContext({
        viewport: { width, height: 844 },
        deviceScaleFactor: 2
      });
      const page = await context.newPage();

      for (const route of DEMO_ROUTES) {
        testCount++;
        await page.goto(`http://127.0.0.1:${port}${route}`, { waitUntil: 'domcontentloaded' });

        if (scale > 1.0) {
          await page.evaluate((s) => {
            document.documentElement.style.fontSize = `${s * 100}%`;
          }, scale);
          await page.waitForTimeout(50);
        }

        const audit = await page.evaluate(() => {
          const bar = document.getElementById('mobile-bottom-toolbar');
          if (!bar) return { found: false, error: 'Bar not found' };

          const barRect = bar.getBoundingClientRect();
          const buttons = Array.from(bar.querySelectorAll('.demo-segment-btn'));
          const violations = [];

          // 1. Kapsayıcı ekran taşma kontrolü
          if (bar.scrollWidth > bar.clientWidth + 2) {
            violations.push({
              type: 'bar_scroll_overflow',
              scrollWidth: bar.scrollWidth,
              clientWidth: bar.clientWidth
            });
          }

          // 2. Her segment butonu ve etiketinin taşma kontrolü
          buttons.forEach((btn, idx) => {
            const btnRect = btn.getBoundingClientRect();
            const labels = Array.from(btn.querySelectorAll('.segment-label'));
            const label = labels.find(el => window.getComputedStyle(el).display !== 'none') || labels[0];

            if (label) {
              const labelRect = label.getBoundingClientRect();
              // Butonun dışına taştı mı (1px tolerans)
              if (labelRect.left < btnRect.left - 2 || labelRect.right > btnRect.right + 2) {
                violations.push({
                  type: 'label_clipped_or_overflow',
                  btnIndex: idx,
                  text: label.textContent?.trim(),
                  btnWidth: btnRect.width,
                  labelWidth: labelRect.width
                });
              }

              // Range rects tek satır kontrolü
              const range = document.createRange();
              range.selectNodeContents(label);
              const rects = range.getClientRects();
              if (rects.length > 1) {
                violations.push({
                  type: 'label_multiline',
                  btnIndex: idx,
                  text: label.textContent?.trim(),
                  lineCount: rects.length
                });
              }
            }
          });

          return {
            found: true,
            violations,
            barWidth: barRect.width,
            buttonCount: buttons.length
          };
        });

        if (!audit.found || audit.violations.length > 0) {
          console.error(`❌ [${route} @ ${width}px font:${scale * 100}%] Taşma İhlali:`, audit);
          totalViolations += audit.violations ? audit.violations.length : 1;
        }

        // 360px & 390px için kanıt ekran görüntüsü kaydet (berber ve restoran)
        if ((width === 360 || width === 390) && (route.includes('berber') || route.includes('restoran')) && scale === 1.0) {
          const shotName = `demo-toolbar-${route.split('/').pop()}-${width}.png`;
          await page.screenshot({
            path: path.join(shotsDir, shotName),
            animations: 'disabled'
          });
        }
      }

      await page.close();
      await context.close();
    }
  }

  await browser.close();
  server.closeAllConnections();
  await new Promise(r => server.close(r));

  console.log(`\n------------------------------------------------------------`);
  console.log(`[PHASE 5A SONUÇ] Toplam Test Kombinasyonu: ${testCount}`);
  console.log(`[PHASE 5A SONUÇ] Toplam Taşma / Kırpılma İhlali: ${totalViolations}`);

  if (totalViolations === 0) {
    console.log('🎉 [PHASE 5A BAŞARILI] Demo alt araç çubuğundaki tüm etiketler 320px-430px x %100-%150 ölçekte sıfır taşma ile doğrulandı!');
    process.exit(0);
  } else {
    console.error(`💥 [PHASE 5A BAŞARISIZ] ${totalViolations} ihlal tespit edildi.`);
    process.exit(1);
  }
}

runDemoToolbarTest().catch(err => {
  console.error('Test hatası:', err);
  process.exit(1);
});
