import { chromium } from 'playwright';
import { startStaticServer } from '../tests/helpers/static-server.mjs';
import path from 'path';

const ARTIFACTS_DIR = 'C:/Users/ozgen/.gemini/antigravity-ide/brain/c4ddadb7-edd3-478e-b9c4-fa211f4d7cc7';

async function capture() {
  console.log('🚀 Görsel Kanıt Yakalama Scripti Başlatılıyor...');
  const { url, close } = await startStaticServer('dist');
  const browser = await chromium.launch({ headless: true });

  try {
    // ==========================================
    // 1. MASAÜSTÜ (1440x900) HERO SAHNESİ KANITLARI
    // ==========================================
    const deskContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2
    });
    const deskPage = await deskContext.newPage();
    await deskPage.goto(`${url}/`, { waitUntil: 'networkidle' });
    await deskPage.waitForTimeout(600);

    // 1.a Berber Seçili (Kehribar Stüdyo Işığı + Mac & iPhone Çift Katman)
    await deskPage.screenshot({
      path: path.join(ARTIFACTS_DIR, 'hero-studio-berber-1440x900.png'),
      fullPage: false
    });
    console.log('✅ hero-studio-berber-1440x900.png kaydedildi');

    // 1.b Güzellik Merkezi Seçili (Eflatun/Pembe Renk Dönüşümü Kanıtı)
    const guzellikTab = await deskPage.$('#sector-tab-guzellik-merkezi');
    if (guzellikTab) {
      await guzellikTab.click();
      await deskPage.waitForTimeout(700);
      await deskPage.screenshot({
        path: path.join(ARTIFACTS_DIR, 'hero-studio-guzellik-1440x900.png'),
        fullPage: false
      });
      console.log('✅ hero-studio-guzellik-1440x900.png kaydedildi');
    }

    // 1.c Restoran Seçili (Zümrüt Yeşili Renk Dönüşümü Kanıtı)
    const restoranTab = await deskPage.$('#sector-tab-restoran');
    if (restoranTab) {
      await restoranTab.click();
      await deskPage.waitForTimeout(700);
      await deskPage.screenshot({
        path: path.join(ARTIFACTS_DIR, 'hero-studio-restoran-1440x900.png'),
        fullPage: false
      });
      console.log('✅ hero-studio-restoran-1440x900.png kaydedildi');
    }

    // 1.d Vitrin Üzerinde Hover Durumu
    const showcaseLink = await deskPage.$('#showcase-link');
    if (showcaseLink) {
      await showcaseLink.hover();
      await deskPage.waitForTimeout(400);
      await deskPage.screenshot({
        path: path.join(ARTIFACTS_DIR, 'hero-studio-hover-1440x900.png'),
        fullPage: false
      });
      console.log('✅ hero-studio-hover-1440x900.png kaydedildi');
    }

    await deskContext.close();

    // ==========================================
    // 2. MOBİL (390x844) HERO SAHNESİ KANITI
    // ==========================================
    const mob390Context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2
    });
    const mob390Page = await mob390Context.newPage();
    await mob390Page.goto(`${url}/`, { waitUntil: 'networkidle' });
    await mob390Page.waitForTimeout(600);

    // Yatay taşma (scrollWidth > innerWidth) kontrolü
    const hasHorizontalOverflow390 = await mob390Page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    console.log(`📱 390x844 Yatay Taşma Durumu: ${hasHorizontalOverflow390 ? 'VAR (HATA!)' : 'YOK (0 Taşma ✅)'}`);

    await mob390Page.screenshot({
      path: path.join(ARTIFACTS_DIR, 'hero-studio-mobile-390x844.png'),
      fullPage: false
    });
    console.log('✅ hero-studio-mobile-390x844.png kaydedildi');
    await mob390Context.close();

    // ==========================================
    // 3. KOMPAKT MOBİL (320x720) HERO SAHNESİ KANITI
    // ==========================================
    const mob320Context = await browser.newContext({
      viewport: { width: 320, height: 720 },
      deviceScaleFactor: 2
    });
    const mob320Page = await mob320Context.newPage();
    await mob320Page.goto(`${url}/`, { waitUntil: 'networkidle' });
    await mob320Page.waitForTimeout(600);

    const hasHorizontalOverflow320 = await mob320Page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    console.log(`📱 320x720 Yatay Taşma Durumu: ${hasHorizontalOverflow320 ? 'VAR (HATA!)' : 'YOK (0 Taşma ✅)'}`);

    await mob320Page.screenshot({
      path: path.join(ARTIFACTS_DIR, 'hero-studio-mobile-320x720.png'),
      fullPage: false
    });
    console.log('✅ hero-studio-mobile-320x720.png kaydedildi');
    await mob320Context.close();

  } finally {
    await browser.close();
    await close();
  }
}

capture().catch((err) => {
  console.error('Hata:', err);
  process.exit(1);
});

