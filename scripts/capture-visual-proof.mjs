import { chromium } from 'playwright';
import { startStaticServer } from '../tests/helpers/static-server.mjs';
import path from 'path';

const ARTIFACTS_DIR = 'C:/Users/ozgen/.gemini/antigravity-ide/brain/c4ddadb7-edd3-478e-b9c4-fa211f4d7cc7';

async function capture() {
  console.log('🚀 Görsel Kanıt Yakalama Scripti Başlatılıyor...');
  const { url, close } = await startStaticServer('dist');
  const browser = await chromium.launch({ headless: true });

  try {
    // 1. MOBİL 390x844: (a) Mobil menü KAPALI, (b) Mobil menü AÇIK
    const mobContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2
    });
    const mobPage = await mobContext.newPage();
    await mobPage.goto(`${url}/`, { waitUntil: 'networkidle' });
    await mobPage.waitForTimeout(400);

    // (a) Mobil menü KAPALI
    await mobPage.screenshot({
      path: path.join(ARTIFACTS_DIR, 'mobile-menu-closed-390x844.png'),
      fullPage: false
    });
    console.log('✅ mobile-menu-closed-390x844.png kaydedildi');

    // (b) Mobil menü AÇIK
    const toggle = await mobPage.$('#mobile-nav-toggle');
    if (toggle) {
      await toggle.click();
      await mobPage.waitForTimeout(400);
      await mobPage.screenshot({
        path: path.join(ARTIFACTS_DIR, 'mobile-menu-open-390x844.png'),
        fullPage: false
      });
      console.log('✅ mobile-menu-open-390x844.png kaydedildi');
    }
    await mobContext.close();

    // 2. MASAÜSTÜ 1440x900
    const deskContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2
    });
    const deskPage = await deskContext.newPage();
    await deskPage.goto(`${url}/`, { waitUntil: 'networkidle' });
    await deskPage.waitForTimeout(400);

    // (a) Hero v2 + Specular Frame
    await deskPage.screenshot({
      path: path.join(ARTIFACTS_DIR, 'desktop-hero-specular-1440x900.png'),
      fullPage: false
    });
    console.log('✅ desktop-hero-specular-1440x900.png kaydedildi');

    // (b) DemoShowcase Bento Spotlight kartları
    const demoSection = await deskPage.$('#demolar');
    if (demoSection) {
      await demoSection.scrollIntoViewIfNeeded();
      await deskPage.waitForTimeout(500);
      await deskPage.screenshot({
        path: path.join(ARTIFACTS_DIR, 'desktop-demoshowcase-bento-1440x900.png'),
        fullPage: false
      });
      console.log('✅ desktop-demoshowcase-bento-1440x900.png kaydedildi');
    }

    // (c) RequestJourney ışıklı akış çizelgesi
    const journeySection = await deskPage.$('#nasil-calisir');
    if (journeySection) {
      await journeySection.scrollIntoViewIfNeeded();
      await deskPage.waitForTimeout(500);
      await deskPage.screenshot({
        path: path.join(ARTIFACTS_DIR, 'desktop-request-journey-1440x900.png'),
        fullPage: false
      });
      console.log('✅ desktop-request-journey-1440x900.png kaydedildi');
    }

    // (d) İç sayfa / İletişim görünümü (Dokunsal Çipler)
    await deskPage.goto(`${url}/iletisim`, { waitUntil: 'networkidle' });
    await deskPage.waitForTimeout(400);
    await deskPage.screenshot({
      path: path.join(ARTIFACTS_DIR, 'desktop-iletisim-page-1440x900.png'),
      fullPage: false
    });
    console.log('✅ desktop-iletisim-page-1440x900.png kaydedildi');

    await deskContext.close();
  } finally {
    await browser.close();
    await close();
  }
}

capture().catch((err) => {
  console.error('Hata:', err);
  process.exit(1);
});
