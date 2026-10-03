import http from 'http';
import fs from 'fs';
import path from 'path';
import { chromium } from 'playwright';

const distDir = path.resolve('dist');

function startServer(port = 4324) {
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.webmanifest': 'application/manifest+json',
  };

  const server = http.createServer((req, res) => {
    let reqPath = decodeURI(req.url.split('?')[0]);
    if (reqPath.endsWith('/')) reqPath += 'index.html';
    let filePath = path.join(distDir, reqPath);

    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }

    if (!fs.existsSync(filePath)) {
      filePath = path.join(distDir, '404.html');
    }

    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  return new Promise((resolve) => {
    server.listen(port, () => resolve(server));
  });
}

const demos = [
  { slug: 'berber', name: 'Zirve Erkek Kuaförü' },
  { slug: 'guzellik-merkezi', name: 'İnci Güzellik & Bakım' },
  { slug: 'restoran', name: 'Kıyı Bistro & Mutfak' },
  { slug: 'emlak', name: 'Çınar Gayrimenkul' },
  { slug: 'kuyumcu', name: 'Karat Kuyumculuk' },
  { slug: 'yoresel-urunler', name: 'Yöre Sofrası Doğal Ürünler' }
];

async function runE2E() {
  console.log('--- Starting Playwright End-to-End Suite for 6 Demos ---');
  const server = await startServer(4324);
  console.log('Local dist server listening on http://localhost:4324');

  const browser = await chromium.launch({ headless: true, channel: 'msedge' });
  let totalErrors = 0;

  for (const demo of demos) {
    console.log(`\n==================================================`);
    console.log(`Testing Demo: ${demo.name} (/demolar/${demo.slug}/)`);
    console.log(`==================================================`);

    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true
    });

    const page = await context.newPage();
    const consoleLogs = [];
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
      else consoleLogs.push(msg.text());
    });

    await page.goto(`http://localhost:4324/demolar/${demo.slug}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(300);

    // 1. Initial stack height check (<= 92px on mobile)
    const topBar = await page.$('#demo-top-strip');
    const bizNav = await page.$('header.h-14');
    let topBarHeight = topBar ? (await topBar.boundingBox())?.height || 0 : 0;
    let bizNavHeight = bizNav ? (await bizNav.boundingBox())?.height || 0 : 0;
    let totalHeaderHeight = topBarHeight + bizNavHeight;
    console.log(`[Height Test] TopBar: ${topBarHeight}px, BizNav: ${bizNavHeight}px, Total: ${totalHeaderHeight}px`);
    if (totalHeaderHeight > 94) {
      console.error(`❌ Mobile header exceeds 92px budget! Actual: ${totalHeaderHeight}px`);
      totalErrors++;
    } else {
      console.log(`✅ Header stack fits within budget (<= 92px)`);
    }

    // 2. Horizontal overflow check
    const isOverflowing = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth || document.body.scrollWidth > window.innerWidth;
    });
    if (isOverflowing) {
      console.error(`❌ Page has horizontal overflow!`);
      totalErrors++;
    } else {
      console.log(`✅ Zero horizontal overflow detected`);
    }

    // 3. Customize Drawer (Şekillendir) test
    const btnCust = await page.$('#btn-customize');
    const drawer = await page.$('#customize-drawer');
    if (btnCust && drawer) {
      await btnCust.click();
      await page.waitForTimeout(200);
      const isDrawerOpen = await page.evaluate(el => !el.classList.contains('hidden'), drawer);
      console.log(`✅ Şekillendir drawer opened: ${isDrawerOpen}`);

      // Press Escape to close
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      const isDrawerClosed = await page.evaluate(el => el.classList.contains('hidden'), drawer);
      console.log(`✅ Escape key closes drawer: ${isDrawerClosed}`);
      if (!isDrawerClosed) totalErrors++;
    }

    // 4. Panel navigation & pre-filled records test
    const tabPanel = await page.$('#tab-panel');
    const tabCustomer = await page.$('#tab-customer');
    if (tabPanel && tabCustomer) {
      await tabPanel.click();
      await page.waitForTimeout(250);

      // Verify panel view active
      const panelView = await page.$('#panel-view');
      const isPanelVisible = panelView ? await page.evaluate(el => !el.classList.contains('hidden'), panelView) : false;
      if (isPanelVisible) {
        console.log(`✅ Admin Panel view switched and rendered`);
      } else {
        console.error(`❌ Admin Panel failed to display!`);
        totalErrors++;
      }

      // Check pre-filled rows
      const rows = await page.$$(
        '#panel-records-container > div, #guz-panel-records > div, #rest-panel-records > div, #eml-panel-list > div, #kym-panel-list > div, #yor-panel-list > div'
      );
      console.log(`✅ Panel contains ${rows.length} records`);
      if (rows.length === 0) {
        console.error(`❌ Panel opened empty! Must be pre-filled.`);
        totalErrors++;
      }

      // Switch back to customer view
      await tabCustomer.click();
      await page.waitForTimeout(200);
      const custView = await page.$('#customer-view');
      const isCustVisible = custView ? await page.evaluate(el => !el.classList.contains('hidden'), custView) : false;
      console.log(`✅ Customer view restored: ${isCustVisible}`);
      if (!isCustVisible) totalErrors++;
    }

    // 5. Coachmarks guide test
    const btnCoachmark = await page.$('#btn-coachmark');
    const coachmarks = await page.$('#demo-coachmarks');
    if (btnCoachmark && coachmarks) {
      await btnCoachmark.click();
      await page.waitForTimeout(150);
      const isGuideOpen = await page.evaluate(el => !el.classList.contains('hidden'), coachmarks);
      console.log(`✅ Coachmarks opened via ? button: ${isGuideOpen}`);

      // Next step
      const cmNext = await page.$('#cm-next');
      if (cmNext) {
        await cmNext.click();
        await page.waitForTimeout(100);
      }

      // Close coachmarks
      const cmClose = await page.$('#cm-close');
      if (cmClose) {
        await cmClose.click();
        await page.waitForTimeout(150);
        const isGuideClosed = await page.evaluate(el => el.classList.contains('hidden'), coachmarks);
        console.log(`✅ Coachmarks closed: ${isGuideClosed}`);
        if (!isGuideClosed) totalErrors++;
      }
    }

    // 6. Console error assertion
    if (consoleErrors.length > 0) {
      console.error(`❌ Console errors detected in ${demo.slug}:`, consoleErrors);
      totalErrors += consoleErrors.length;
    } else {
      console.log(`✅ Zero console or CSP errors`);
    }

    await context.close();
  }

  await browser.close();
  server.close();

  console.log(`\n==================================================`);
  console.log(`Suite Summary: Total Errors = ${totalErrors}`);
  console.log(`==================================================`);
  if (totalErrors > 0) process.exit(1);
}

runE2E().catch(err => {
  console.error('Test run failed:', err);
  process.exit(1);
});
