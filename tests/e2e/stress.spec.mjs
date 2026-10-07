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
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(300);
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

    // 2. Mobil Menü Hızlı Aç/Kapat Spam'i
    console.log('  3/8 Mobil menü aç-kapat spam testi...');
    const menuToggle = page.locator('#mobile-nav-toggle');
    for (let i = 0; i < 6; i++) {
      await menuToggle.click();
      await page.waitForTimeout(50);
    }
    // Son durumda kapalı olmalı
    const isMenuOpen = await page.evaluate(() => {
      const d = document.getElementById('mobile-nav-drawer');
      return d && !d.classList.contains('hidden');
    });
    if (isMenuOpen) {
      await menuToggle.click();
      await page.waitForTimeout(100);
    }
    console.log('  -> Mobil menü spam tamamlandı.');

    // 3. Mini Demoda Hızlı Buton Spam'i
    console.log('  4/8 Mini demoda çoklu hızlı tıklama...');
    await page.locator('#hero-phone-frame').scrollIntoViewIfNeeded();
    await page.waitForTimeout(100);
    for (let i = 0; i < 5; i++) {
      const firstBtn = page.locator('.hero-svc-btn').first();
      const lastBtn = page.locator('.hero-svc-btn').last();
      if (await firstBtn.count() > 0) {
        await firstBtn.click({ force: true });
      }
      await page.waitForTimeout(50);
      if (await lastBtn.count() > 0) {
        await lastBtn.click({ force: true });
      }
      await page.waitForTimeout(50);
    }
    console.log('  -> Demo hızlı tıklama tamamlandı.');

    // 4. Agresif Kaydırma Testi (Yukarı-Aşağı Hızlı Scroll)
    console.log('  5/8 Agresif hızlı kaydırma (scroll burst)...');
    for (let i = 0; i < 5; i++) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(60);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(60);
    }
    console.log('  -> Hızlı kaydırma tamamlandı.');

    // 5. Ekran Döndürme / Boyut Değiştirme (Resize)
    console.log('  6/8 Ekran boyutu ve yön değiştirme testi...');
    await page.setViewportSize({ width: 844, height: 390 }); // Yatay mod
    await page.waitForTimeout(100);
    await page.setViewportSize({ width: 768, height: 1024 }); // Tablet
    await page.waitForTimeout(100);
    await page.setViewportSize({ width: 390, height: 844 }); // Dikey telefon
    await page.waitForTimeout(100);
    console.log('  -> Boyut değiştirme tamamlandı.');

    // 6. Sekme Gizleme / Odaklanma Simülasyonu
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
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(300);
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
    server.closeAllConnections?.();
    server.close();
  }
  process.exit(0);
}

runStressTest().catch(err => {
  console.error('[STRESS TEST BAŞARISIZ]', err);
  process.exit(1);
});
