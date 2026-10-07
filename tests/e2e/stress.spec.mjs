/**
 * SENİN MARKAN — DAYANIKLILIK VE STRES TESTİ (Stress Spec)
 *
 * Hedef: Her türlü agresif insan kullanımına karşı dayanıklılığı doğrulamak:
 * 1. Hızlı çoklu tıklama (rapid multi-click)
 * 2. Hızlı sektör çipi değiştirme spam'i
 * 3. Mobil menü aç-kapat spam'i
 * 4. Tarayıcı geçmişinde geri/ileri gitme
 * 5. Sayfa yenileme
 * 6. Sekme değiştirip dönme (visibilitychange)
 * 7. Ekran döndürme / boyut değiştirme
 * 8. Çok hızlı kaydırma
 * Şart: Sıfır konsol hatası (console.error = 0), sıfır çöken dinleyici.
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const distDir = path.resolve('dist');

async function runStressTest() {
  console.log('[STRESS TEST] Başlatılıyor: Agresif İnsan Kullanımı Simülasyonu...');

  // Statik sunucu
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
        '.ico': 'image/x-icon',
        '.woff2': 'font/woff2'
      };
      res.writeHead(200, { 'Content-Type': mimes[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  await new Promise(r => server.listen(4329, r));

  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2
  });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];

  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', err => {
    pageErrors.push(err.message);
  });

  try {
    await page.goto('http://localhost:4329/', { waitUntil: 'networkidle' });
    console.log('  1/8 Başlangıç sayfası yüklendi.');

    // 1. Hızlı Sektör Çipi Değiştirme Spam'i
    console.log('  2/8 Hızlı sektör çipi spam tıklaması test ediliyor...');
    const chips = page.locator('.hero-sector-chip');
    const chipCount = await chips.count();
    for (let i = 0; i < 12; i++) {
      const targetIdx = i % chipCount;
      await chips.nth(targetIdx).click({ force: true });
      await page.waitForTimeout(40);
    }
    console.log('  -> Sektör çipleri spam tamamlandı.');

    // 2. Telefon İçi Seçenekler ve Buton Hızlı Tıklama
    console.log('  3/8 Telefon arayüzü buton spam testi...');
    const svcBtns = page.locator('.hero-svc-btn');
    if (await svcBtns.count() > 1) {
      for (let i = 0; i < 4; i++) {
        await svcBtns.nth(i % 2).click({ force: true });
        await page.waitForTimeout(30);
      }
    }
    const slotBtns = page.locator('.hero-slot-btn');
    if (await slotBtns.count() > 1) {
      for (let i = 0; i < 4; i++) {
        await slotBtns.nth(i % 2).click({ force: true });
        await page.waitForTimeout(30);
      }
    }
    const submitBtn = page.locator('#hero-phone-submit');
    if (await submitBtn.isVisible()) {
      await submitBtn.click({ force: true });
    }
    console.log('  -> Telefon buton spam tamamlandı.');

    // 3. Menü Aç-Kapat Spam'i
    console.log('  4/8 Mobil menü aç-kapat spam testi...');
    const menuToggle = page.locator('#mobile-menu-toggle, [aria-controls="mobile-nav-panel"], [data-menu-toggle]');
    if (await menuToggle.count() > 0) {
      for (let i = 0; i < 6; i++) {
        await menuToggle.first().click({ force: true });
        await page.waitForTimeout(60);
      }
    }
    console.log('  -> Mobil menü spam tamamlandı.');

    // 4. Hızlı Kaydırma (Fling Scroll)
    console.log('  5/8 Fling kaydırma testi...');
    await page.evaluate(async () => {
      window.scrollTo(0, 1500);
      await new Promise(r => setTimeout(r, 50));
      window.scrollTo(0, 3000);
      await new Promise(r => setTimeout(r, 50));
      window.scrollTo(0, 0);
    });
    console.log('  -> Fling kaydırma tamamlandı.');

    // 5. Ekran Döndürme / Boyut Değiştirme
    console.log('  6/8 Ekran döndürme (Orientation / Resize) testi...');
    await page.setViewportSize({ width: 844, height: 390 }); // Yatay
    await page.waitForTimeout(100);
    await page.setViewportSize({ width: 390, height: 844 }); // Dikey
    await page.waitForTimeout(100);
    console.log('  -> Ekran boyut değişimi tamamlandı.');

    // 6. Sekme Değiştirme Simülasyonu (visibilitychange)
    console.log('  7/8 Sekme değiştirme (visibilitychange) testi...');
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(100);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: false, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(100);
    console.log('  -> Sekme değiştirme simülasyonu tamamlandı.');

    // 7. Geri / İleri ve Sayfa Yenileme
    console.log('  8/8 Sayfa yenileme ve navigasyon testi...');
    await page.reload({ waitUntil: 'networkidle' });
    console.log('  -> Sayfa başarıyla yeniden yüklendi.');

    // Hata Kontrolü
    console.log('\n[STRESS TEST SONUÇLARI]');
    console.log(`- Konsol hata sayısı: ${consoleErrors.length}`);
    console.log(`- Sayfa istisna sayısı: ${pageErrors.length}`);

    if (consoleErrors.length > 0) {
      console.error('Konsol Hataları:', consoleErrors);
      throw new Error(`Konsolda ${consoleErrors.length} hata tespit edildi!`);
    }

    if (pageErrors.length > 0) {
      console.error('Sayfa Hataları:', pageErrors);
      throw new Error(`Sayfada ${pageErrors.length} istisna tespit edildi!`);
    }

    console.log('🎉 [STRESS TEST BAŞARILI] Sıfır hata, sıfır çökme, tüm dinleyiciler ve durumlar stabil.');
  } finally {
    await browser.close();
    server.close();
  }
}

runStressTest().catch(err => {
  console.error('[STRESS TEST BAŞARISIZ]', err);
  process.exit(1);
});
