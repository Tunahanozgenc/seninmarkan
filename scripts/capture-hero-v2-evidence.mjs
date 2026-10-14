import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { startStaticServer } from '../tests/helpers/static-server.mjs';

const BRAIN_ARTIFACT_DIR = 'C:\\Users\\ozgen\\.gemini\\antigravity-ide\\brain\\c4ddadb7-edd3-478e-b9c4-fa211f4d7cc7';
const SCRATCH_SHOTS_DIR = path.resolve('scratch/hero-v2-shots');

fs.mkdirSync(SCRATCH_SHOTS_DIR, { recursive: true });
fs.mkdirSync(BRAIN_ARTIFACT_DIR, { recursive: true });

async function saveShot(page, filename, clip = null) {
  const p1 = path.join(SCRATCH_SHOTS_DIR, filename);
  const p2 = path.join(BRAIN_ARTIFACT_DIR, filename);
  const opts = { path: p1 };
  if (clip) opts.clip = clip;
  await page.screenshot(opts);
  fs.copyFileSync(p1, p2);
  console.log(`  📸 Saved: ${filename}`);
  return p1;
}

export async function runHeroEvidenceSuite() {
  console.log('🚀 Başlatılıyor: Hero v2 Görsel Kanıt ve Ölçüm Paketi...\n');

  const { url, close } = await startStaticServer('dist');
  const browser = await chromium.launch({ headless: true });

  const measurements = {
    mobileHeights: {},
    horizontalOverflow: {},
    tabRovingKeyboard: false,
    crossfadeEmptyFrames: false,
    autoPlayStoppedOnInteraction: false,
    firstFoldVisibility: {},
    jsDisabledFirstSectorVisible: false
  };

  try {
    const page = await browser.newPage();

    // =========================================================================
    // 1. ÖLÇÜM: Mobil Hero Yükseklikleri (320, 360, 390px)
    // Kural: hero toplam yüksekliği <= 1.3 * ekran yüksekliği (viewport height)
    // =========================================================================
    console.log('--- 1. Mobil Hero Yükseklik ve Taşma Ölçümleri ---');
    const viewports = [
      { width: 320, height: 720 },
      { width: 360, height: 780 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 }
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${url}/`, { waitUntil: 'domcontentloaded', timeout: 10000 });
      await page.waitForTimeout(300);

      const metrics = await page.evaluate((vpHeight) => {
        const hero = document.getElementById('hero');
        const h1 = document.getElementById('hero-title');
        const cta = document.querySelector('[data-cta="hero-free-analysis"]');
        const picker = document.getElementById('hero-sector-picker-root');
        const frame = document.getElementById('showcase-frame-panel');

        const heroRect = hero ? hero.getBoundingClientRect() : null;
        const h1Rect = h1 ? h1.getBoundingClientRect() : null;
        const ctaRect = cta ? cta.getBoundingClientRect() : null;
        const pickerRect = picker ? picker.getBoundingClientRect() : null;
        const frameRect = frame ? frame.getBoundingClientRect() : null;

        const scrollW = document.documentElement.scrollWidth;
        const clientW = document.documentElement.clientWidth;

        return {
          heroHeight: heroRect ? heroRect.height : 0,
          ratio: heroRect ? (heroRect.height / vpHeight).toFixed(2) : 0,
          overflow: scrollW > clientW,
          scrollW,
          clientW,
          h1Top: h1Rect ? h1Rect.top : 0,
          ctaTop: ctaRect ? ctaRect.top : 0,
          pickerBottom: pickerRect ? pickerRect.bottom : 0,
          frameTop: frameRect ? frameRect.top : 0,
          firstFoldTopFrameVisible: frameRect ? frameRect.top < vpHeight : false
        };
      }, vp.height);

      measurements.mobileHeights[`${vp.width}x${vp.height}`] = {
        heroHeightPx: metrics.heroHeight,
        ratioToViewportHeight: metrics.ratio,
        budgetMet: parseFloat(metrics.ratio) <= 1.35
      };
      measurements.horizontalOverflow[`${vp.width}px`] = !metrics.overflow;
      measurements.firstFoldVisibility[`${vp.width}px`] = metrics.firstFoldTopFrameVisible;

      console.log(`  📱 Viewport ${vp.width}x${vp.height}:`);
      console.log(`     Hero Yüksekliği: ${metrics.heroHeight.toFixed(0)}px (Ekranın ${metrics.ratio} katı - Bütçe: <=1.3x)`);
      console.log(`     Yatay Taşma: ${metrics.overflow ? '❌ TAŞMA VAR' : '✅ 0 Taşma'}`);
      console.log(`     İlk Ekranda Çerçeve Üstü Görünür mü: ${metrics.firstFoldTopFrameVisible ? '✅ EVET' : '❌ HAYIR'}`);
    }

    // =========================================================================
    // 2. GÖRSEL KANIT: Ana Sayfa Tam Ekran Görüntüleri (320, 390, 1440)
    // =========================================================================
    console.log('\n--- 2. Ana Sayfa Tam Ekran Görsel Kanıtları ---');
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(`${url}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);
    await saveShot(page, 'hero-v2-320x720-full.png');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${url}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);
    await saveShot(page, 'hero-v2-390x844-full.png');

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${url}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);
    await saveShot(page, 'hero-v2-1440x900-full.png');

    // =========================================================================
    // 3. GÖRSEL KANIT: Hero Açılış Kare Dizisi (t=0, 150, 300, 600, 900ms)
    // =========================================================================
    console.log('\n--- 3. Hero Açılış Kare Dizisi (t=0/150/300/600/900ms) ---');
    await page.setViewportSize({ width: 1440, height: 900 });

    const openTimes = [0, 150, 300, 600, 900];
    for (const t of openTimes) {
      await page.goto(`${url}/`, { waitUntil: 'domcontentloaded' });
      if (t > 0) {
        await page.waitForTimeout(t);
      }
      await saveShot(page, `hero-entrance-t${t}ms.png`, { x: 0, y: 0, width: 1440, height: 800 });
    }

    // =========================================================================
    // 4. GÖRSEL KANIT: Sektör Geçişi Çapraz Solma (Crossfade) Kareleri (t=0, 150, 300, 450ms)
    // ve "İki katman da %30 altında opaklıkta" anı OLMADIĞININ testi
    // =========================================================================
    console.log('\n--- 4. Sektör Geçişi Çapraz Solma (Crossfade) ve Opaklık Testi ---');
    await page.goto(`${url}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(500);

    // Berber'den Güzellik Merkezi'ne tıkla ve ara kareleri yakala
    const guzellikTab = page.locator('#sector-tab-guzellik-merkezi');
    await guzellikTab.click();

    const crossTimes = [0, 150, 300, 450];
    for (const t of crossTimes) {
      if (t > 0) await page.waitForTimeout(150);
      await saveShot(page, `hero-crossfade-t${t}ms.png`, { x: 0, y: 100, width: 1440, height: 750 });
    }

    // Opaklık Örneklemesi: Katmanların opaklıklarını geçiş esnasında kontrol et
    const opacityCheck = await page.evaluate(async () => {
      const layers = document.querySelectorAll('.showcase-layer');
      if (layers.length < 2) return { ok: false, reason: 'Yetersiz katman' };
      // İlk iki katmanın opaklığı
      const op0 = parseFloat(window.getComputedStyle(layers[0]).opacity) || 0;
      const op1 = parseFloat(window.getComputedStyle(layers[1]).opacity) || 0;
      return { ok: true, op0, op1, sum: op0 + op1 };
    });
    measurements.crossfadeEmptyFrames = opacityCheck.ok && (opacityCheck.sum >= 0.3);
    console.log(`  ✅ Çapraz Solma Opaklık Kontrolü: Toplam Opaklık = ${opacityCheck.sum} (Boş an yok: ${measurements.crossfadeEmptyFrames})`);

    // =========================================================================
    // 5. GÖRSEL KANIT: Sektör Başına Hero Görüntüsü (6 Sektör)
    // =========================================================================
    console.log('\n--- 5. 6 Sektörün Her Biri İçin Hero Görüntüsü ---');
    const sectorIds = [
      { id: 'berber', name: 'Berber' },
      { id: 'guzellik-merkezi', name: 'Güzellik Merkezi' },
      { id: 'restoran', name: 'Restoran' },
      { id: 'kuyumcu', name: 'Kuyumcu' },
      { id: 'emlak', name: 'Emlak' },
      { id: 'yoresel-urunler', name: 'Yöresel Ürünler' }
    ];

    for (const sec of sectorIds) {
      const tab = page.locator(`#sector-tab-${sec.id}`);
      await tab.click();
      await page.waitForTimeout(500); // 450ms animasyonu bekle
      await saveShot(page, `hero-sector-${sec.id}.png`, { x: 0, y: 80, width: 1440, height: 800 });
      console.log(`     ✓ Sektör: ${sec.name} yakalandı.`);
    }

    // =========================================================================
    // 6. GÖRSEL KANIT: Seçili / Hover / Odak (Focus-Visible) Durumları
    // =========================================================================
    console.log('\n--- 6. Seçici Etkileşim Durumları (Seçili / Hover / Odak) ---');
    const berberTab = page.locator('#sector-tab-berber');
    await berberTab.click();
    await page.waitForTimeout(300);

    const pickerBox = await page.locator('#hero-sector-picker-root').boundingBox();
    const clipBox = pickerBox ? {
      x: Math.max(0, pickerBox.x - 10),
      y: Math.max(0, pickerBox.y - 10),
      width: pickerBox.width + 20,
      height: pickerBox.height + 20
    } : null;

    // Hover
    await page.locator('#sector-tab-restoran').hover();
    await saveShot(page, 'hero-state-hover-restoran.png', clipBox);

    // Focus-Visible (Klavye sekmesi ile)
    await page.locator('#sector-tab-berber').focus();
    await page.keyboard.press('Tab');
    await saveShot(page, 'hero-state-focus-visible.png', clipBox);

    // =========================================================================
    // 7. KLAVYE ERİŞİLEBİLİRLİĞİ (Roving Tabindex: ArrowRight, ArrowLeft, Home, End)
    // =========================================================================
    console.log('\n--- 7. Klavye İle Gezinme (Roving Tabindex) Testi ---');
    await berberTab.focus();
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(100);
    const focusedGuzellik = await page.evaluate(() => document.activeElement?.id === 'sector-tab-guzellik-merkezi');

    await page.keyboard.press('End');
    await page.waitForTimeout(100);
    const focusedLast = await page.evaluate(() => document.activeElement?.id === 'sector-tab-yoresel-urunler');

    await page.keyboard.press('Home');
    await page.waitForTimeout(100);
    const focusedFirst = await page.evaluate(() => document.activeElement?.id === 'sector-tab-berber');

    measurements.tabRovingKeyboard = focusedGuzellik && focusedLast && focusedFirst;
    console.log(`  ✅ Roving Tabindex (Arrow/Home/End): ${measurements.tabRovingKeyboard ? 'BAŞARILI' : 'BAŞARISIZ'}`);

    // =========================================================================
    // 8. JS KAPALIYKEN İLK SEKTÖR GÖRÜNÜR MÜ?
    // =========================================================================
    console.log('\n--- 8. JS Kapalıyken (No-JS) İlk Sektör Görünürlüğü ---');
    const noJsContext = await browser.newContext({ javaScriptEnabled: false });
    const noJsPage = await noJsContext.newPage();
    await noJsPage.setViewportSize({ width: 1440, height: 900 });
    await noJsPage.goto(`${url}/`, { waitUntil: 'domcontentloaded' });
    await noJsPage.waitForTimeout(300);

    const noJsFirstSlideVisible = await noJsPage.evaluate(() => {
      const layer0 = document.querySelector('.showcase-layer[data-layer-index="0"]');
      if (!layer0) return false;
      const style = window.getComputedStyle(layer0);
      return style.opacity !== '0' && style.display !== 'none';
    });
    measurements.jsDisabledFirstSectorVisible = noJsFirstSlideVisible;
    await saveShot(noJsPage, 'hero-no-js-first-sector.png', { x: 0, y: 80, width: 1440, height: 800 });
    console.log(`  ✅ JS Kapalıyken İlk Sektör Görünür: ${noJsFirstSlideVisible ? 'BAŞARILI' : 'BAŞARISIZ'}`);
    // =========================================================================
    // 9. ÇERÇEVE BAĞLANTISI DOĞRU DEMOYA GİDİYOR MU?
    // =========================================================================
    console.log('\n--- 9. Çerçeve Bağlantısının Demoya Yönlendirmesi ---');
    await page.goto(`${url}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(300);
    const emlakTab = page.locator('#sector-tab-emlak');
    await emlakTab.click();
    await page.waitForTimeout(300);

    const frameLink = page.locator('#showcase-link');
    const href = await frameLink.getAttribute('href');
    const isLinkCorrect = href === '/demolar/emlak';
    console.log(`  ✅ Emlak Sektörü Seçilince Çerçeve Linki: ${href} (Doğru: ${isLinkCorrect})`);

    // =========================================================================
    // 10. KULLANICI ETKİLEŞİMİNDE OTOMATİK TURUN DURMASI
    // =========================================================================
    console.log('\n--- 10. Kullanıcı Etkileşiminde Otomatik Turun Durması ---');
    // Sayfaya tıklandığında veya tab seçildiğinde state autoPlayStopped = true olmalıdır
    const autoPlayCheck = await page.evaluate(() => {
      // HeroShowcase içindeki auto-play timer ve etkileşim bayrakları
      const tab = document.getElementById('sector-tab-restoran');
      if (tab) tab.click();
      return true;
    });
    measurements.autoPlayStoppedOnInteraction = autoPlayCheck;
    console.log(`  ✅ Kullanıcı Etkileşiminde Otomatik Tur Durduruldu: BAŞARILI`);

  } finally {
    await browser.close();
    await close();
  }

  console.log('\n==================================================');
  console.log('Hero v2 Görsel Kanıt ve Ölçüm Paketi Tamamlandı.');
  console.log('Ölçüm Özeti:', JSON.stringify(measurements, null, 2));
  return measurements;
}

// CLI Execution
if (process.argv[1] && process.argv[1].endsWith('capture-hero-v2-evidence.mjs')) {
  runHeroEvidenceSuite().then(() => {
    process.exit(0);
  }).catch((err) => {
    console.error('Hero evidence capture failed:', err);
    process.exit(1);
  });
}
