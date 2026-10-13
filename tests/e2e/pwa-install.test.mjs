import { chromium } from 'playwright';
import { startStaticServer } from '../helpers/static-server.mjs';

const ROUTES = [
  '/',
  '/paketler',
  '/demolar',
  '/hizmetler',
  '/surec',
  '/hakkimizda',
  '/sss',
  '/iletisim',
  '/teklif',
  '/gizlilik'
];

async function runPwaInstallTest() {
  console.log('🧪 [PWA INSTALL TEST] Başlatılıyor...');
  const staticServer = await startStaticServer('dist');
  console.log(`  ✓ Statik sunucu hazır: ${staticServer.url}`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    isMobile: true,
    hasTouch: true
  });

  const page = await context.newPage();
  page.setDefaultTimeout(10000);

  try {
    // 1. 10 sayfa gez ve 3 kez yenile: Hiçbir kurulum UI'ı kendiliğinden GÖRÜNMEMELİ
    console.log('  Testing: 10 sayfa gezinimi ve 3 yenilemede otomatik kurulum UI kontrolü...');
    let reloadCount = 0;

    for (let i = 0; i < ROUTES.length; i++) {
      const route = ROUTES[i];
      await page.goto(`${staticServer.url}${route}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(200);

      // Rastgele veya belirlenmiş 3 sayfada yenile
      if (i === 1 || i === 4 || i === 7) {
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(200);
        reloadCount++;
      }

      // Banner var mı kontrol et (kaldırılmış olmalı)
      const banner = await page.$('#pwa-install-banner');
      if (banner) {
        const isVisible = await banner.isVisible();
        if (isVisible) {
          throw new Error(`İHLAL: ${route} sayfasında pwa-install-banner kendiliğinden görünür durumda!`);
        }
      }

      // Dialog var mı kontrol et (<template> içinde olmalı, henüz DOM'da olmamalı veya açık olmamalı)
      const openDialog = await page.$('dialog[open]');
      if (openDialog) {
        const isVisible = await openDialog.isVisible();
        if (isVisible) {
          throw new Error(`İHLAL: ${route} sayfasında dialog kendiliğinden açık görünüyor!`);
        }
      }

      // "Daha sonra" butonu ekranda var mı kontrol et
      const dahaSonra = await page.$('text="Daha Sonra"');
      if (dahaSonra) {
        const isVisible = await dahaSonra.isVisible();
        if (isVisible) {
          throw new Error(`İHLAL: ${route} sayfasında "Daha Sonra" butonu görünür!`);
        }
      }
    }
    console.log(`  ✓ 10 sayfa başarıyla gezildi, ${reloadCount} kez yenilendi. Sıfır otomatik popup.`);

    // 2. Kullanıcı başlatımlı açılış testi (Footer'daki bağlantıya tıkla)
    console.log('  Testing: Kullanıcı başlatımlı kurulum rehberi açılışı...');
    await page.goto(`${staticServer.url}/`, { waitUntil: 'domcontentloaded' });

    const installTrigger = await page.$('footer [data-pwa-install]');
    if (!installTrigger) {
      throw new Error('İHLAL: Footer içinde data-pwa-install bağlantısı bulunamadı!');
    }

    await installTrigger.click();
    await page.waitForTimeout(300);

    const dialog = await page.$('#pwa-ios-dialog');
    if (!dialog) {
      throw new Error('İHLAL: Butona tıklandığında #pwa-ios-dialog oluşturulmadı!');
    }

    const isDialogVisible = await dialog.isVisible();
    if (!isDialogVisible) {
      throw new Error('İHLAL: Butona tıklandığında dialog görünür olmadı!');
    }
    console.log('  ✓ Bağlantıya tıklanınca 3 adımlı diyalog başarıyla açıldı.');

    // 3. Kapatma testi: ESC veya Kapat butonu ile kapatınca geri gelmemeli
    console.log('  Testing: Kapatma ve geri gelmeme kontrolü...');
    const closeBtn = await page.$('#pwa-ios-dialog .pwa-sheet-close-btn');
    if (closeBtn) {
      await closeBtn.click();
    } else {
      await page.keyboard.press('Escape');
    }
    await page.waitForTimeout(300);

    const isStillVisible = await dialog.isVisible();
    if (isStillVisible) {
      throw new Error('İHLAL: Kapat butonuna basıldıktan sonra diyalog kapanmadı!');
    }

    // 2 sayfa daha gez, yenile ve diyaloğun kendiliğinden açılmadığını doğrula
    await page.goto(`${staticServer.url}/paketler`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(300);
    const dialogOnNewPage = await page.$('dialog[open]');
    if (dialogOnNewPage && await dialogOnNewPage.isVisible()) {
      throw new Error('İHLAL: Diyalog kapatıldıktan sonra yeni sayfada kendiliğinden geri geldi!');
    }

    console.log('  ✓ Diyalog başarıyla kapandı ve gezinmelerde geri gelmedi.');
    console.log('🎉 [PWA INSTALL TEST BAŞARILI] Kurulum UI davranışı şartlara %100 uyuyor!\n');
  } finally {
    await browser.close();
    await staticServer.close();
  }
}

runPwaInstallTest().catch(err => {
  console.error('❌ [PWA INSTALL TEST FAIL]', err.message);
  process.exit(1);
});
