import { chromium } from 'playwright';
import { startStaticServer } from './static-server.mjs';

/**
 * GENERAL TEXT OVERFLOW AND CLIPPING DETECTOR
 *
 * Evaluates every visible box element on a page across viewport widths,
 * font scaling factors, and interactive UI states.
 * Uses Range.getClientRects() against box bounding rects with 0.5px tolerance.
 */

export async function detectTextOverflow(page, { tolerance = 0.5 } = {}) {
  return await page.evaluate(({ tolerance }) => {
    const violations = [];

    function isVisible(el) {
      if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
      if (el.classList.contains('sr-only') || el.classList.contains('visually-hidden')) return false;
      return true;
    }

    function isVisualBox(_el, style) {
      const bt = parseFloat(style.borderTopWidth) || 0;
      const br = parseFloat(style.borderRightWidth) || 0;
      const bb = parseFloat(style.borderBottomWidth) || 0;
      const bl = parseFloat(style.borderLeftWidth) || 0;
      const hasBorder = (bt > 0 || br > 0 || bb > 0 || bl > 0) &&
        style.borderStyle !== 'none' && style.borderColor !== 'transparent';

      let hasBg = false;
      const bg = style.backgroundColor;
      if (bg && bg !== 'transparent') {
        const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d\.]+))?\)/);
        if (m) {
          const a = m[4] !== undefined ? parseFloat(m[4]) : 1;
          if (a > 0.02) hasBg = true;
        } else {
          hasBg = true;
        }
      }

      const hasShadow = style.boxShadow && style.boxShadow !== 'none';
      const hasOverflowControl = style.overflowX !== 'visible' || style.overflowY !== 'visible';

      return hasBorder || hasBg || hasShadow || hasOverflowControl;
    }

    function isScrollContainer(el, style) {
      const isScrollX = style.overflowX === 'auto' || style.overflowX === 'scroll';
      const isScrollY = style.overflowY === 'auto' || style.overflowY === 'scroll';
      const hasClass = el.classList.contains('overflow-x-auto') ||
        el.classList.contains('overflow-y-auto') ||
        el.classList.contains('snap-x') ||
        el.classList.contains('snap-mandatory') ||
        el.classList.contains('scrollbar-none') ||
        el.hasAttribute('data-horizontal-scroll') ||
        el.hasAttribute('data-scroll-container') ||
        el.id === 'palette-results-list' ||
        el.id === 'mobile-nav-drawer';
      return isScrollX || isScrollY || hasClass;
    }

    function getCssSelector(el) {
      if (el.id) return `#${el.id}`;
      let path = [];
      let cur = el;
      while (cur && cur.nodeType === Node.ELEMENT_NODE && cur !== document.body && path.length < 4) {
        let tag = cur.tagName.toLowerCase();
        let classes = Array.from(cur.classList).slice(0, 2).map(c => `.${c}`).join('');
        path.unshift(`${tag}${classes}`);
        cur = cur.parentElement;
      }
      return path.join(' > ');
    }

    const elements = document.querySelectorAll('*');
    for (const el of elements) {
      if (!isVisible(el)) continue;
      if (['SCRIPT', 'STYLE', 'SVG', 'PATH', 'CIRCLE', 'LINE', 'RECT', 'G', 'DEFS', 'HEAD', 'HTML', 'BODY'].includes(el.tagName)) continue;

      const style = window.getComputedStyle(el);
      const isBox = isVisualBox(el, style);
      if (!isBox) continue;

      const boxRect = el.getBoundingClientRect();
      const scrollable = isScrollContainer(el, style);

      // Check 1: scrollWidth / scrollHeight overflow on boxes with non-visible overflow
      if (!scrollable) {
        const xOverflow = el.scrollWidth - el.clientWidth;
        const yOverflow = el.scrollHeight - el.clientHeight;

        if (xOverflow > tolerance && (style.overflowX === 'hidden' || style.overflowX === 'clip')) {
          violations.push({
            type: 'box-scroll-overflow-x',
            selector: getCssSelector(el),
            overflowAmount: Math.round(xOverflow * 10) / 10,
            text: (el.innerText || '').slice(0, 60).replace(/\s+/g, ' ').trim()
          });
        }
        if (yOverflow > tolerance && (style.overflowY === 'hidden' || style.overflowY === 'clip')) {
          violations.push({
            type: 'box-scroll-overflow-y',
            selector: getCssSelector(el),
            overflowAmount: Math.round(yOverflow * 10) / 10,
            text: (el.innerText || '').slice(0, 60).replace(/\s+/g, ' ').trim()
          });
        }
      }

      // Check 2: Range text rect inspection against box boundary
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      let textNode;
      const range = document.createRange();

      while ((textNode = walker.nextNode())) {
        const nodeText = textNode.nodeValue?.trim();
        if (!nodeText) continue;

        // Skip text nodes inside scroll containers
        if (scrollable) continue;

        range.selectNodeContents(textNode);
        const rects = range.getClientRects();

        for (let i = 0; i < rects.length; i++) {
          const r = rects[i];
          if (r.width <= 0 || r.height <= 0) continue;

          const rightExcess = r.right - boxRect.right;
          const leftExcess = boxRect.left - r.left;
          const bottomExcess = r.bottom - boxRect.bottom;

          // Ignore if the box overflow is visible (normal flow) unless it has clear clipping or rigid bounds
          if (style.overflowX !== 'visible' && rightExcess > tolerance) {
            violations.push({
              type: 'text-clip-right',
              selector: getCssSelector(el),
              text: nodeText.slice(0, 50),
              excess: Math.round(rightExcess * 10) / 10
            });
            break;
          }

          if (style.overflowX !== 'visible' && leftExcess > tolerance) {
            violations.push({
              type: 'text-clip-left',
              selector: getCssSelector(el),
              text: nodeText.slice(0, 50),
              excess: Math.round(leftExcess * 10) / 10
            });
            break;
          }

          if (style.overflowY !== 'visible' && bottomExcess > tolerance) {
            violations.push({
              type: 'text-clip-bottom',
              selector: getCssSelector(el),
              text: nodeText.slice(0, 50),
              excess: Math.round(bottomExcess * 10) / 10
            });
            break;
          }
        }
      }
    }

    return violations;
  }, { tolerance });
}

/**
 * Runner executing the test matrix
 */
export async function runMatrixAudit({
  routes = [
    '/',
    '/hizmetler',
    '/paketler',
    '/demolar',
    '/demolar/berber',
    '/demolar/restoran',
    '/demolar/kuyumcu',
    '/demolar/guzellik-merkezi',
    '/demolar/emlak',
    '/demolar/yoresel-urunler',
    '/surec',
    '/hakkimizda',
    '/iletisim',
    '/sss',
    '/teklif',
    '/gizlilik',
    '/kullanim-sartlari',
    '/kvkk'
  ],
  widths = [280, 320, 360, 375, 390, 412, 430, 768],
  fontScales = [100, 130, 150]
} = {}) {
  const { server, port } = await startStaticServer('dist');
  const baseUrl = `http://127.0.0.1:${port}`;

  console.log(`🚀 Starting Text Overflow & Clip Detector on ${baseUrl}...`);
  console.log(`   Routes (${routes.length}): ${routes.join(', ')}`);
  console.log(`   Widths (${widths.length}): ${widths.join(', ')}px`);
  console.log(`   Font Scales (${fontScales.length}): ${fontScales.map(s => `%${s}`).join(', ')}`);

  const browser = await chromium.launch({ headless: true });
  const allViolations = [];

  try {
    const context = await browser.newContext();
    const page = await context.newPage();

    for (const route of routes) {
      console.log(`\n📄 Auditing Route: ${route}`);

      for (const width of widths) {
        await page.setViewportSize({ width, height: 844 });

        for (const scale of fontScales) {
          await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded', timeout: 15000 });

          // Apply font-size scale
          await page.evaluate((scalePct) => {
            document.documentElement.style.fontSize = `${scalePct}%`;
          }, scale);

          await page.waitForTimeout(60);

          // 1. State: default
          let violations = await detectTextOverflow(page);
          for (const v of violations) {
            allViolations.push({ route, width, scale: `%${scale}`, state: 'default', ...v });
          }

          // 2. State: mobile menu open (on mobile viewports)
          if (width < 1024) {
            const menuToggle = await page.$('#mobile-nav-toggle');
            if (menuToggle) {
              await menuToggle.click().catch(() => {});
              await page.waitForTimeout(60);
              const menuViolations = await detectTextOverflow(page);
              for (const v of menuViolations) {
                allViolations.push({ route, width, scale: `%${scale}`, state: 'menu_open', ...v });
              }
              const closeBtn = await page.$('#mobile-drawer-close-btn');
              if (closeBtn) await closeBtn.click().catch(() => {});
            }
          }

          // 3. State: command palette open
          await page.evaluate(() => {
            window.__smPalette?.open?.();
          }).catch(() => {});
          await page.waitForTimeout(60);
          const paletteViolations = await detectTextOverflow(page);
          for (const v of paletteViolations) {
            allViolations.push({ route, width, scale: `%${scale}`, state: 'palette_open', ...v });
          }
          await page.evaluate(() => {
            window.__smPalette?.close?.();
          }).catch(() => {});

          // 4. State: demo toggle (if demo page)
          if (route.startsWith('/demolar/')) {
            const toggleBtn = await page.$('[data-tab-role="preview-mode"]');
            if (toggleBtn) {
              await toggleBtn.click().catch(() => {});
              await page.waitForTimeout(60);
              const toggleViolations = await detectTextOverflow(page);
              for (const v of toggleViolations) {
                allViolations.push({ route, width, scale: `%${scale}`, state: 'demo_toggled', ...v });
              }
            }
          }
        }
      }
    }
  } finally {
    await browser.close();
    server.closeAllConnections();
    await new Promise(r => server.close(r));
  }

  // Report
  console.log('\n==================================================');
  console.log(`Text Overflow Audit Complete. Total Violations: ${allViolations.length}`);
  if (allViolations.length > 0) {
    console.error('\n❌ VIOLATIONS FOUND:');
    allViolations.slice(0, 30).forEach((v, idx) => {
      console.error(`  [#${idx + 1}] Route: ${v.route} | Width: ${v.width}px | Scale: ${v.scale} | State: ${v.state}`);
      console.error(`       Selector: ${v.selector}`);
      console.error(`       Type: ${v.type} (${v.excess || v.overflowAmount}px)`);
      console.error(`       Text: "${v.text}"`);
    });
    if (allViolations.length > 30) {
      console.error(`  ... and ${allViolations.length - 30} more violations.`);
    }
    return { success: false, violations: allViolations };
  } else {
    console.log('🎉 0 VIOLATIONS FOUND across all viewports and font scales!');
    return { success: true, violations: [] };
  }
}

// CLI Execution
if (process.argv[1] && process.argv[1].endsWith('text-clip.mjs')) {
  runMatrixAudit().then(({ success }) => {
    if (!success) process.exit(1);
    process.exit(0);
  }).catch((err) => {
    console.error('Audit failed with error:', err);
    process.exit(1);
  });
}
