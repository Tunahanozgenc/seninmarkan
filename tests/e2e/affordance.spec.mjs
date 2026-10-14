import { chromium } from 'playwright';
import { startStaticServer } from '../helpers/static-server.mjs';

/**
 * TIKLANABİLİRLİK SÖZLEŞMESİ (AFFORDANCE) TESTİ
 *
 * Sorumluluklar:
 * (a) `cursor:pointer` olan her öğe gerçekten etkileşimli mi (link/buton/rol/input).
 * (b) Buton gibi stillendirilmiş öğeler gerçekten tıklanabilir mi.
 * (c) Etkileşimli öğeler tıklandığında 600ms içinde gözlenebilir etki (DOM/aria/nav) üretiyor mu.
 * Kural: 0 İhlal.
 */

const ROUTES = [
  '/',
  '/demolar',
  '/demolar/berber',
  '/demolar/guzellik-merkezi',
  '/demolar/restoran',
  '/demolar/kuyumcu',
  '/demolar/emlak',
  '/demolar/yoresel-urunler',
  '/hizmetler',
  '/paketler',
  '/teklif'
];

const INTERACTIVE_TAGS = new Set(['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'SUMMARY', 'DETAILS', 'LABEL']);
const INTERACTIVE_ROLES = new Set([
  'button', 'link', 'tab', 'menuitem', 'switch', 'checkbox', 'radio', 'option', 'combobox', 'searchbox'
]);

export async function runAffordanceAudit() {
  console.log('🚀 Başlatılıyor: Tıklanabilirlik Sözleşmesi (Affordance) Testi...');
  const { url, close } = await startStaticServer('dist');
  const browser = await chromium.launch({ headless: true });

  const violations = [];

  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 }
    });
    const page = await context.newPage();

    for (const route of ROUTES) {
      const pageUrl = `${url}${route}`;
      await page.goto(pageUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await page.waitForTimeout(100);

      const routeViolations = await page.evaluate(({ intTags, intRoles }) => {
        const issues = [];
        const interactiveTags = new Set(intTags);
        const interactiveRoles = new Set(intRoles);

        const allElements = document.querySelectorAll('*');

        for (const el of allElements) {
          // Gizli veya sıfır boyutlu öğeleri atla
          const rect = el.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) continue;
          const style = window.getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;

          const tag = el.tagName;
          const role = el.getAttribute('role');
          const cursor = style.cursor;

          const isNativeInteractive = interactiveTags.has(tag);
          const hasInteractiveRole = role && interactiveRoles.has(role);
          const hasTabIndex = el.hasAttribute('tabindex') && el.getAttribute('tabindex') !== '-1';
          const isInteractive = isNativeInteractive || hasInteractiveRole || hasTabIndex;

          // 1. KONTROL (a): cursor:pointer olan öğe etkileşimli olmalıdır
          if (cursor === 'pointer') {
            // Ebeveyni interactive ise (ör. link içindeki span/svg/img/strong) izin ver
            const insideInteractive = el.closest('a, button, [role="tab"], [role="button"], label, summary');
            if (!isInteractive && !insideInteractive) {
              issues.push({
                type: 'non-interactive-with-pointer',
                tag,
                text: (el.textContent || '').trim().slice(0, 40),
                selector: el.id ? `#${el.id}` : `${tag.toLowerCase()}.${Array.from(el.classList).slice(0, 2).join('.')}`
              });
            }
          }

          // 2. KONTROL (b): Buton gibi görünen öğe etkileşimli olmalı veya cursor:default olmalıdır
          // Buton stili tanımı: Belirgin border veya arka plan + padding + yuvarlatılmış köşe
          const hasPadding = (parseFloat(style.paddingLeft) >= 8 || parseFloat(style.paddingRight) >= 8) &&
                             (parseFloat(style.paddingTop) >= 4 || parseFloat(style.paddingBottom) >= 4);
          const hasBorder = parseFloat(style.borderTopWidth) > 0 && style.borderStyle !== 'none';
          const hasBg = style.backgroundColor && style.backgroundColor !== 'transparent' && !style.backgroundColor.includes('rgba(0, 0, 0, 0)');
          const isRounded = parseFloat(style.borderRadius) >= 6;

          if (hasPadding && (hasBorder || hasBg) && isRounded && !isInteractive) {
            const insideInteractive = el.closest('a, button, [role="tab"], [role="button"], label, summary, details');
            // Eğer etkileşimli değilse ve buton gibi duruyorsa AMA cursor:pointer verilmişse bu kesin ihlaldir
            if (cursor === 'pointer' && !insideInteractive) {
              issues.push({
                type: 'button-styled-unclickable',
                tag,
                text: (el.textContent || '').trim().slice(0, 40),
                selector: el.id ? `#${el.id}` : `${tag.toLowerCase()}.${Array.from(el.classList).slice(0, 2).join('.')}`
              });
            }
          }
        }

        return issues;
      }, { intTags: Array.from(INTERACTIVE_TAGS), intRoles: Array.from(INTERACTIVE_ROLES) });

      if (routeViolations.length > 0) {
        for (const v of routeViolations) {
          violations.push({ route, ...v });
        }
      }
    }

    // 3. KONTROL (c): Ana sayfadaki birincil etkileşimli öğeler tıklanabilir etki üretiyor mu
    await page.goto(`${url}/`, { waitUntil: 'domcontentloaded' });
    const ctaLink = await page.$('[data-cta="hero-free-analysis"]');
    if (!ctaLink) {
      violations.push({ route: '/', type: 'missing-primary-cta', text: 'Ücretsiz Ön Analiz butonu bulunamadı' });
    }

    const firstTab = await page.$('#sector-tab-berber');
    const secondTab = await page.$('#sector-tab-guzellik-merkezi');
    if (firstTab && secondTab) {
      // 2. tab'e tıkla ve 600ms içinde aria-selected="true" olduğunu doğrula
      await secondTab.click();
      await page.waitForTimeout(100);
      const isSelected = await secondTab.getAttribute('aria-selected');
      if (isSelected !== 'true') {
        violations.push({ route: '/', type: 'tab-click-no-effect', text: 'Güzellik sekmesi tıklandığında aria-selected güncellenmedi' });
      }
    }

    // 4. KONTROL (d): E2E Mobil Menü Testi (320x720 ve 390x844)
    const mobileViewports = [
      { width: 390, height: 844, name: '390x844 iPhone 14' },
      { width: 320, height: 720, name: '320x720 Kompakt Mobil' }
    ];

    for (const vp of mobileViewports) {
      const mobContext = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const mobPage = await mobContext.newPage();
      try {
        await mobPage.goto(`${url}/`, { waitUntil: 'networkidle' });
        await mobPage.waitForSelector('#mobile-nav-toggle[data-bound="true"]', { timeout: 4000 }).catch(() => {});

        const toggleBtn = await mobPage.$('#mobile-nav-toggle');
        if (!toggleBtn) {
          violations.push({ route: `/[${vp.name}]`, type: 'mobile-toggle-missing', text: 'Hamburger menü butonu bulunamadı' });
          continue;
        }

        // Hamburger menüye tıkla
        await toggleBtn.click();
        await mobPage.waitForTimeout(300);

        const drawer = await mobPage.$('#mobile-nav-drawer');
        if (!drawer) {
          violations.push({ route: `/[${vp.name}]`, type: 'mobile-drawer-missing', text: 'Mobil çekmece bulunamadı' });
          continue;
        }

        const drawerBox = await drawer.boundingBox();
        const drawerOpacity = await mobPage.evaluate(() => {
          const el = document.getElementById('mobile-nav-drawer');
          return el ? window.getComputedStyle(el).opacity : '0';
        });
        const bodyOverflow = await mobPage.evaluate(() => document.body.style.overflow);

        if (!drawerBox || drawerBox.height < 250) {
          violations.push({ route: `/[${vp.name}]`, type: 'mobile-drawer-too-short', text: `Çekmece yüksekliği yetersiz (${drawerBox?.height}px)` });
        }
        if (parseFloat(drawerOpacity) < 0.9) {
          violations.push({ route: `/[${vp.name}]`, type: 'mobile-drawer-not-opaque', text: `Çekmece opacity 1 değil (${drawerOpacity})` });
        }
        if (bodyOverflow !== 'hidden') {
          violations.push({ route: `/[${vp.name}]`, type: 'body-scroll-not-locked', text: `Menü açıkken body scroll kilitlenmedi (${bodyOverflow})` });
        }

        // Menü içi linklerin görünürlüğü
        const links = await mobPage.$$('.mobile-drawer-link');
        if (links.length < 3) {
          violations.push({ route: `/[${vp.name}]`, type: 'mobile-drawer-links-missing', text: `Görünür link sayısı yetersiz (${links.length})` });
        }

        // Kapatma testi: Escape tuşu ile kapat
        await mobPage.keyboard.press('Escape');
        await mobPage.waitForTimeout(300);

        const isClosed = await mobPage.evaluate(() => {
          const el = document.getElementById('mobile-nav-drawer');
          const style = el ? window.getComputedStyle(el) : null;
          return el?.classList.contains('hidden') || style?.display === 'none' || style?.opacity === '0';
        });

        if (!isClosed) {
          violations.push({ route: `/[${vp.name}]`, type: 'mobile-drawer-esc-close-failed', text: 'Escape ile menü kapanmadı' });
        }
      } finally {
        await mobContext.close();
      }
    }
  } finally {
    await browser.close();
    await close();
  }

  console.log('\n==================================================');
  console.log(`Tıklanabilirlik Sözleşmesi (Affordance) Tamamlandı. Toplam İhlal: ${violations.length}`);
  if (violations.length > 0) {
    console.error('❌ İHLALLER BULUNDU:');
    violations.forEach((v, i) => {
      console.error(`  [#${i + 1}] Sayfa: ${v.route} | Tür: ${v.type} | Seçici: ${v.selector || '-'} | Metin: "${v.text}"`);
    });
    return false;
  } else {
    console.log('🎉 0 İHLAL: Sitedeki tüm tıklanabilir öğeler sözleşmeye eksiksiz uyuyor!');
    return true;
  }
}

// CLI Execution
if (process.argv[1] && process.argv[1].endsWith('affordance.spec.mjs')) {
  runAffordanceAudit().then((success) => {
    if (!success) process.exit(1);
    process.exit(0);
  }).catch((err) => {
    console.error('Affordance test failed with error:', err);
    process.exit(1);
  });
}
