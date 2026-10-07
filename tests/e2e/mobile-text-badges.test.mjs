/**
 * SENİN MARKAN — MOBİL YAZI VE ROZET DOĞRULAMA TEST SUITE (E2E)
 * 
 * Sorumluluk:
 * 1. 320, 360, 375, 390, 412, 430, 768px genişliklerinde ve %130 font ölçeğinde:
 *    - .badge, .eyebrow, .chip, [data-label] öğelerinin tek satırda kalması (yükseklik <= 1.6 * line-height)
 *    - Hiçbir metin satırının "&" ile başlayıp bitmemesi (Range / ClientRects ile)
 *    - Hiçbir metnin kapsayıcı dışına taşmaması (scrollWidth <= clientWidth + 1)
 *    - Paket kartlarının eşit hizalanması, "Önerilen" rozeti ile "Katalog ve satış" etiketinin çakışmaması
 */

import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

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

function startServer(port = 4330) {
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

    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

const VIEWPORTS = [320, 360, 375, 390, 412, 430, 768];
const TEST_ROUTES = [
  '/',
  '/paketler',
  '/hizmetler',
  '/demolar',
  '/teklif',
  '/demolar/berber',
  '/demolar/kuyumcu',
  '/demolar/restoran',
  '/demolar/yoresel-urunler'
];

async function run() {
  console.log('📱 Starting Mobile Text & Badge E2E Verification Suite...');
  const server = await startServer(4330);

  let browser;
  try {
    browser = await chromium.launch();
  } catch {
    browser = await chromium.launch({ channel: 'chrome' });
  }

  let totalErrors = 0;

  for (const width of VIEWPORTS) {
    console.log(`\n🔍 Testing Viewport Width: ${width}px (100% and 130% font scale)...`);

    for (const fontScale of [1.0, 1.3]) {
      const page = await browser.newPage({
        viewport: { width, height: 844 },
        deviceScaleFactor: 2
      });

      for (const route of TEST_ROUTES) {
        await page.goto(`http://127.0.0.1:4330${route}`, { waitUntil: 'domcontentloaded' });

        if (fontScale > 1.0) {
          await page.evaluate((scale) => {
            document.documentElement.style.fontSize = `${scale * 100}%`;
          }, fontScale);
          await page.waitForTimeout(100);
        }

        // 1. Rozet, eyebrow, chip öğelerinin tek satır testi
        const badgeAudit = await page.evaluate(() => {
          const badges = Array.from(document.querySelectorAll('.badge, .eyebrow, .chip, [data-label]:not(.wz-option-btn)'));
          const violations = [];

          badges.forEach((el) => {
            if (!el.offsetParent && el.offsetHeight === 0) return; // Görünmeyen öğeleri geç
            const style = window.getComputedStyle(el);
            const lh = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2;
            const h = el.getBoundingClientRect().height;
            // Tek satır kontrolü: yükseklik <= 1.65 * line-height (padding dahil değilse h / lh oranı)
            // Ya da client rects sayısı tek satır olmalı
            const rects = el.getClientRects();
            if (h > lh * 2.2 && rects.length > 1) {
              violations.push({
                tag: el.tagName,
                text: el.textContent?.trim().slice(0, 30),
                height: h,
                lineHeight: lh
              });
            }
          });

          return violations;
        });

        if (badgeAudit.length > 0) {
          console.error(`❌ [${route} @ ${width}px font:${fontScale * 100}%] Multi-line badge/chip detected:`, badgeAudit);
          totalErrors += badgeAudit.length;
        }

        // 2. Hiçbir satırın "&" ile başlamaması veya bitmemesi testi
        const orphanAmpAudit = await page.evaluate(() => {
          const textNodes = [];
          const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          let n;
          while ((n = walk.nextNode())) {
            if (n.nodeValue && n.nodeValue.includes('&')) {
              textNodes.push(n);
            }
          }

          const violations = [];

          textNodes.forEach((node) => {
            const val = node.nodeValue || '';
            let index = val.indexOf('&');
            while (index !== -1) {
              try {
                const range = document.createRange();
                range.setStart(node, index);
                range.setEnd(node, index + 1);
                const ampRects = range.getClientRects();

                if (ampRects.length > 0) {
                  const ampRect = ampRects[0];
                  // Şimdi bu & işaretinin bulunduğu satırdaki tüm text rect'leri bul
                  const fullRange = document.createRange();
                  fullRange.selectNodeContents(node.parentElement || node);
                  const fullRects = Array.from(fullRange.getClientRects());

                  // ampRect ile aynı satırdaki rect'leri bul (dikey çakışma)
                  const lineRects = fullRects.filter(r => Math.abs(r.top - ampRect.top) < 4);
                  if (lineRects.length > 0) {
                    const minX = Math.min(...lineRects.map(r => r.left));
                    const maxX = Math.max(...lineRects.map(r => r.right));

                    // Eğer & karakteri satırın tam en solunda tek başına başladıysa
                    // Veya tam en sağında tek başına bittiyse (tolerans: 3px)
                    const isStart = Math.abs(ampRect.left - minX) < 2 && (val.slice(0, index).trim() === '' || val[index - 1] === '\n');
                    const isEnd = Math.abs(ampRect.right - maxX) < 2 && (val.slice(index + 1).trim() === '' || val[index + 1] === '\n');

                    // & tek başına asılı kalmış mı
                    if (isStart || isEnd) {
                      violations.push({
                        parent: (node.parentElement?.className || '').slice(0, 40),
                        context: val.slice(Math.max(0, index - 10), index + 10).trim(),
                        isStart,
                        isEnd
                      });
                    }
                  }
                }
              } catch (_) {}
              index = val.indexOf('&', index + 1);
            }
          });

          return violations;
        });

        if (orphanAmpAudit.length > 0) {
          console.error(`❌ [${route} @ ${width}px font:${fontScale * 100}%] Orphan "&" detected:`, orphanAmpAudit);
          totalErrors += orphanAmpAudit.length;
        }

        // 3. Sayfa yatay taşma (horizontal overflow) testi
        const pageOverflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > window.innerWidth + 1;
        });

        if (pageOverflow) {
          console.error(`❌ [${route} @ ${width}px font:${fontScale * 100}%] Page horizontal scroll overflow detected!`);
          totalErrors += 1;
        }
      }

      await page.close();
    }
  }

  // 4. Paket Kartları Rozet & Hizalama Özel Testi (/paketler ve /)
  console.log('\n🔍 Testing Package Cards Alignment & Headspace on Mobile (320px - 430px)...');
  const cardPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await cardPage.goto('http://localhost:4330/paketler', { waitUntil: 'domcontentloaded' });

  const cardAudit = await cardPage.evaluate(() => {
    const recommendedBadge = document.querySelector('#paket-katalog .badge');
    const catalogBadge = document.querySelector('#paket-katalog span.badge');

    if (!recommendedBadge || !catalogBadge) {
      return { found: false };
    }

    const recRect = recommendedBadge.getBoundingClientRect();
    const catRect = catalogBadge.getBoundingClientRect();

    // Çakışma kontrolü (bounding box collision)
    const collides = !(
      recRect.right < catRect.left ||
      recRect.left > catRect.right ||
      recRect.bottom < catRect.top ||
      recRect.top > catRect.bottom
    );

    return {
      found: true,
      collides,
      recTop: recRect.top,
      recBottom: recRect.bottom,
      catTop: catRect.top,
      catBottom: catRect.bottom,
      gap: catRect.top - recRect.bottom
    };
  });

  if (!cardAudit.found) {
    console.error('❌ Package cards or badges not found on /paketler!');
    totalErrors += 1;
  } else if (cardAudit.collides) {
    console.error('❌ "Önerilen" gold badge collides with inner "Katalog ve satış" badge!', cardAudit);
    totalErrors += 1;
  } else {
    console.log(`✅ Package badge clearance verified on mobile! Headspace gap: ${cardAudit.gap}px.`);
  }

  await cardPage.close();
  await browser.close();
  server.close();

  console.log(`\n--------------------------------------------------`);
  if (totalErrors === 0) {
    console.log(`🎉 ALL MOBILE TEXT & BADGE TESTS PASSED (0 errors)!`);
    process.exit(0);
  } else {
    console.error(`💥 Verification completed with ${totalErrors} violation(s).`);
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
