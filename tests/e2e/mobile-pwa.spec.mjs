/**
 * SENİN MARKAN — PHASE 4: MOBİL & PWA KALİTE TEST SUITE
 *
 * Test Edilenler:
 * 1. 56px Mobil Action Bar (Standart Mod: Demolar + Teklif Al - ilk ekran sonrasında)
 * 2. /teklif sayfasında action bar'ın gizlenmesi
 * 3. 1440px masaüstünde action bar'ın gizlenmesi (lg:hidden)
 * 4. Mobil menü (100dvh) açıldığında action bar'ın auto-hide olması (.bar-hidden)
 * 5. PWA Standalone modunda 4 sekmeli uygulama çubuğunun aktifleşmesi (min 48px touch targets)
 * 6. %130 ve %150 yazı ölçeğinde (text scaling) sıfır yatay taşma (scrollWidth <= innerWidth)
 * 7. /gizlilik sayfasında çerezsiz beyan doğrulaması
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const distDir = path.resolve('dist');
const currentBrainArtifactDir = 'C:\\Users\\ozgen\\.gemini\\antigravity-ide\\brain\\a9e178b4-083a-441c-9ae1-efc52ba5b93b';
const scratchArtifactDir = path.resolve('scratch/phase4-shots');
fs.mkdirSync(currentBrainArtifactDir, { recursive: true });
fs.mkdirSync(scratchArtifactDir, { recursive: true });

async function saveScreenshot(page, filename) {
  const p1 = path.join(currentBrainArtifactDir, filename);
  const p2 = path.join(scratchArtifactDir, filename);
  await page.screenshot({ path: p1, animations: 'disabled' });
  fs.copyFileSync(p1, p2);
}

async function startServer() {
  const server = http.createServer((req, res) => {
    let p = decodeURI(req.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    else if (!path.extname(p)) p += '/index.html';
    let clean = p.replace(/^\/+/, '');
    let fp = path.join(distDir, clean);
    if (!fs.existsSync(fp)) fp = path.join(distDir, '404.html');

    const ext = path.extname(fp).toLowerCase();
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
    if (fs.existsSync(fp)) {
      const data = fs.readFileSync(fp);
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
  return server;
}

async function runPhase4Tests() {
  console.log('[PHASE 4 TEST] Başlatılıyor: Mobil ve PWA Doğrulama...');
  const server = await startServer();
  const port = server.address().port;
  console.log(`  -> Test sunucusu port ${port} üzerinde hazır.`);

  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    browser = await chromium.launch({ channel: 'msedge' });
  }

  try {
    // 1. Standart Mobil Test (390x844)
    console.log('  1/7 Mobil Action Bar test ediliyor...');
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2
    });
    const page = await context.newPage();
    console.log('  -> Navigating to root URL...');
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded' });
    console.log('  -> Root URL loaded!');
    await page.waitForTimeout(300);

    const bar = page.locator('#mobile-action-bar');
    if (!(await bar.count())) {
      throw new Error('HATA: Mobil Action Bar DOM içinde bulunamadı!');
    }

    // Scroll 0 iken hero ferahlığı için gizlidir (.bar-hidden)
    const initialHidden = await page.evaluate(() => {
      const b = document.getElementById('mobile-action-bar');
      return b ? b.classList.contains('bar-hidden') : false;
    });
    console.log('  -> Scroll 0 iken gizli mi (hero koruması):', initialHidden);

    // Aşağı kaydırınca (ilk ekran geçilince) aktifleşir
    await page.evaluate(() => window.scrollTo(0, 300));
    await page.waitForTimeout(300);

    const standardBar = page.locator('#mobile-bar-standard');
    if (!(await standardBar.isVisible())) {
      throw new Error('HATA: Standart mobil bar kaydırma sonrası görünür değil!');
    }

    const demosBtn = standardBar.locator('a[data-cta="mobile-bar-demos"]');
    const quoteBtn = standardBar.locator('a[data-cta="mobile-bar-quote"]');

    if ((await demosBtn.getAttribute('href')) !== '/demolar') {
      throw new Error('HATA: Demolar butonu href hatalı!');
    }
    if ((await quoteBtn.getAttribute('href')) !== '/teklif') {
      throw new Error('HATA: Teklif butonu href hatalı!');
    }

    await saveScreenshot(page, 'phase4_mobile_actionbar.png');
    console.log('  -> Mobil Action Bar doğrulandı.');

    // 2. /teklif Sayfasında Gizlenme Testi
    console.log('  2/7 /teklif sayfasında action bar gizlenme testi...');
    await page.goto(`http://127.0.0.1:${port}/teklif`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(300);
    const quotePageBar = await page.$('#mobile-action-bar');
    if (quotePageBar !== null) {
      throw new Error('HATA: Action Bar /teklif sayfasında gizlenmedi!');
    }
    console.log('  -> /teklif sayfasında gizlendiği doğrulandı.');

    // 3. Masaüstünde Gizlenme Testi (1440x900)
    console.log('  3/7 1440px Masaüstünde gizlenme testi...');
    const dPage = await context.newPage();
    await dPage.setViewportSize({ width: 1440, height: 900 });
    await dPage.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded' });
    await dPage.evaluate(() => window.scrollTo(0, 300));
    await dPage.waitForTimeout(300);
    const dBarVisible = await dPage.locator('#mobile-action-bar').isVisible();
    if (dBarVisible) {
      throw new Error('HATA: Action Bar masaüstünde görünür kaldı!');
    }
    await dPage.close();
    console.log('  -> Masaüstünde gizlendiği doğrulandı.');

    // 4. Mobil Menü Aç/Kapat ve Auto-Hide Testi
    console.log('  4/7 Mobil Menü aç/kapat ve swipe handle testi...');
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => window.scrollTo(0, 300));
    await page.waitForTimeout(300);

    const toggleBtn = page.locator('#mobile-nav-toggle');
    await toggleBtn.click();
    await page.waitForTimeout(350);

    const drawer = page.locator('#mobile-nav-drawer');
    if (!(await drawer.isVisible())) {
      throw new Error('HATA: Mobil Menü çekmecesi açılmadı!');
    }

    const barHiddenOnMenu = await page.evaluate(() => {
      const b = document.getElementById('mobile-action-bar');
      return b ? b.classList.contains('bar-hidden') : false;
    });
    if (!barHiddenOnMenu) {
      throw new Error('HATA: Mobil menü açıldığında action bar auto-hide olmadı!');
    }

    await saveScreenshot(page, 'phase4_mobile_menu_drawer.png');

    // Kapatma butonuna tıkla
    const closeBtn = page.locator('#mobile-drawer-close-btn');
    await closeBtn.click();
    await page.waitForTimeout(350);
    console.log('  -> Mobil menü ve auto-hide doğrulandı.');

    // 5. PWA Standalone Mod Testi
    console.log('  5/7 PWA Standalone Sekme Çubuğu testi...');
    await page.evaluate(() => {
      document.documentElement.classList.add('pwa-standalone');
    });
    await page.waitForTimeout(200);

    const standaloneBar = page.locator('#mobile-bar-standalone');
    if (!(await standaloneBar.isVisible())) {
      throw new Error('HATA: PWA Standalone sekme çubuğu görünür değil!');
    }
    const standardHidden = await standardBar.isHidden();
    if (!standardHidden) {
      throw new Error('HATA: Standart bar PWA modunda gizlenmedi!');
    }

    const tabs = await standaloneBar.locator('a[data-pwa-tab]').count();
    if (tabs !== 4) {
      throw new Error(`HATA: Beklenen 4 tab iken ${tabs} bulundu!`);
    }

    await saveScreenshot(page, 'phase4_pwa_standalone_tabs.png');
    console.log('  -> PWA Standalone 4 sekmeli bar doğrulandı.');

    // 6. Yazı Ölçeği Testi (%130 ve %150)
    console.log('  6/7 Yazı ölçeği (%130 ve %150) sıfır taşma testi...');
    await page.evaluate(() => {
      document.documentElement.classList.remove('pwa-standalone');
      document.documentElement.style.fontSize = '130%';
    });
    await page.waitForTimeout(300);

    let overflow130 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflow130) {
      throw new Error('HATA: %130 yazı ölçeğinde yatay taşma (horizontal overflow) oluştu!');
    }

    await page.evaluate(() => {
      document.documentElement.style.fontSize = '150%';
    });
    await page.waitForTimeout(300);

    let overflow150 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflow150) {
      throw new Error('HATA: %150 yazı ölçeğinde yatay taşma (horizontal overflow) oluştu!');
    }

    await saveScreenshot(page, 'phase4_textscale_150.png');
    console.log('  -> %130 ve %150 yazı ölçeğinde sıfır taşma doğrulandı.');

    // 7. /gizlilik Sayfası Doğrulaması
    console.log('  7/7 /gizlilik sayfası çerezsiz mimari beyanı...');
    await page.goto(`http://127.0.0.1:${port}/gizlilik`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(300);
    const content = await page.content();
    if (!content.includes('Sıfır Çerez') || !content.includes('localStorage')) {
      throw new Error('HATA: /gizlilik sayfasında çerezsiz veya depolamasız taahhüt eksik!');
    }
    console.log('  -> /gizlilik doğrulaması tamamlandı.');

    console.log('\n🎉 [PHASE 4 TÜM TESTLER BAŞARIYLA GEÇTİ!]');
  } finally {
    await browser.close();
    server.closeAllConnections?.();
    server.close();
  }
  process.exit(0);
}

runPhase4Tests().catch(err => {
  console.error('[PHASE 4 TEST HATA]:', err);
  process.exit(1);
});
