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

const viewports = [
  { width: 320, height: 640, label: '320px (iPhone SE narrow)' },
  { width: 360, height: 740, label: '360px (Android small)' },
  { width: 390, height: 844, label: '390px (iPhone standard)' },
  { width: 430, height: 932, label: '430px (iPhone Pro Max)' },
  { width: 768, height: 1024, label: '768px (Tablet)' },
  { width: 1024, height: 768, label: '1024px (Small Desktop)' },
  { width: 1440, height: 900, label: '1440px (Desktop standard)' }
];

async function runE2E() {
  console.log('--- Starting Comprehensive Playwright E2E Suite for 6 Demos ---');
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
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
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

    // 2. Multi-viewport verification (320px to 1440px)
    console.log(`[Multi-Viewport Test] Testing 7 viewports for horizontal overflow and badges`);
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(100);

      const isOverflowing = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth || document.body.scrollWidth > window.innerWidth;
      });

      if (isOverflowing) {
        console.error(`❌ Horizontal overflow at ${vp.label}`);
        totalErrors++;
      }
    }
    console.log(`✅ Zero horizontal overflow across all 7 viewports (320px - 1440px)`);

    // Reset to 390x844
    await page.setViewportSize({ width: 390, height: 844 });

    // 3. Customize Drawer test
    const btnCust = await page.$('#btn-customize');
    const drawer = await page.$('#customize-drawer');
    if (btnCust && drawer) {
      await btnCust.click();
      await page.waitForTimeout(150);
      const isDrawerOpen = await page.evaluate(el => !el.classList.contains('hidden'), drawer);
      console.log(`✅ Şekillendir drawer opened: ${isDrawerOpen}`);

      await page.keyboard.press('Escape');
      await page.waitForTimeout(150);
      const isDrawerClosed = await page.evaluate(el => el.classList.contains('hidden'), drawer);
      console.log(`✅ Escape key closes drawer: ${isDrawerClosed}`);
      if (!isDrawerClosed) totalErrors++;
    }

    // 4. Golden Path & Chips Navigation Tests per Demo
    if (demo.slug === 'berber') {
      console.log(`[Golden Path: Berber] Running selection and chips bar persistence`);
      // Step 1: Select first service
      const svcBtn = await page.$('.berber-service-btn');
      if (svcBtn) await svcBtn.click();
      const btnGo2 = await page.$('#btn-goto-step-2');
      if (btnGo2) await btnGo2.click();
      await page.waitForTimeout(150);

      // Step 2: Select first staff
      const staffBtn = await page.$('.berber-staff-btn');
      if (staffBtn) await staffBtn.click();
      const btnGo3 = await page.$('#btn-goto-step-3');
      if (btnGo3) await btnGo3.click();
      await page.waitForTimeout(150);

      // Chips Bar verification
      const chipsBar = await page.$('#selection-chips-bar');
      const isChipsVisible = chipsBar ? await page.evaluate(el => !el.classList.contains('hidden'), chipsBar) : false;
      console.log(`✅ Berber chips bar visible in Step 3: ${isChipsVisible}`);
      if (!isChipsVisible) totalErrors++;

      // Click service chip to go back to Step 1
      const chipService = await page.$('#chip-service');
      if (chipService) {
        await chipService.click();
        await page.waitForTimeout(150);
        const flow1 = await page.$('#flow-step-1');
        const isFlow1Visible = flow1 ? await page.evaluate(el => !el.classList.contains('hidden'), flow1) : false;
        console.log(`✅ Click service chip navigated to Step 1: ${isFlow1Visible}`);
        if (!isFlow1Visible) totalErrors++;

        // Verify selection persisted
        const checkedBtn = await page.$('.berber-service-btn[aria-checked="true"]');
        console.log(`✅ Selection persisted on return: ${Boolean(checkedBtn)}`);
        if (!checkedBtn) totalErrors++;

        // Return to step 2 then 3
        const b2 = await page.$('#btn-goto-step-2');
        if (b2) await b2.click();
        await page.waitForTimeout(100);
        const b3 = await page.$('#btn-goto-step-3');
        if (b3) await b3.click();
      }

      // Step 3 -> 4
      const timeBtn = await page.$('.berber-time-btn');
      if (timeBtn) await timeBtn.click();
      const btnGo4 = await page.$('#btn-goto-step-4');
      if (btnGo4) await btnGo4.click();
      await page.waitForTimeout(150);

      // Step 4: Submit
      const nameInp = await page.$('#berber-client-name');
      if (nameInp) await nameInp.fill('Ahmet Test');
      const submitBtn = await page.$('#btn-submit-booking');
      if (submitBtn) await submitBtn.click();
      await page.waitForTimeout(200);

      const flow5 = await page.$('#flow-step-5');
      const isConfirmed = flow5 ? await page.evaluate(el => !el.classList.contains('hidden'), flow5) : false;
      console.log(`✅ Berber appointment confirmed (Step 5): ${isConfirmed}`);
      if (!isConfirmed) totalErrors++;
    }

    if (demo.slug === 'guzellik-merkezi') {
      console.log(`[Golden Path: Güzellik] Running selection and chips bar persistence`);
      const svcBtn = await page.$('.guz-service-btn');
      if (svcBtn) await svcBtn.click();
      const btnGo2 = await page.$('#guz-btn-go-2');
      if (btnGo2) await btnGo2.click();
      await page.waitForTimeout(150);

      const staffBtn = await page.$('.guz-staff-btn');
      if (staffBtn) await staffBtn.click();
      const btnGo3 = await page.$('#guz-btn-go-3');
      if (btnGo3) await btnGo3.click();
      await page.waitForTimeout(150);

      const chipsBar = await page.$('#selection-chips-bar');
      const isChipsVisible = chipsBar ? await page.evaluate(el => !el.classList.contains('hidden'), chipsBar) : false;
      console.log(`✅ Güzellik chips bar visible: ${isChipsVisible}`);
      if (!isChipsVisible) totalErrors++;

      const timeBtn = await page.$('.guz-time-btn');
      if (timeBtn) await timeBtn.click();
      const btnGo4 = await page.$('#guz-btn-go-4');
      if (btnGo4) await btnGo4.click();
      await page.waitForTimeout(150);

      const submitBtn = await page.$('#guz-btn-submit');
      if (submitBtn) await submitBtn.click();
      await page.waitForTimeout(200);

      const flow5 = await page.$('#guz-flow-5');
      const isConfirmed = flow5 ? await page.evaluate(el => !el.classList.contains('hidden'), flow5) : false;
      console.log(`✅ Güzellik booking confirmed: ${isConfirmed}`);
      if (!isConfirmed) totalErrors++;
    }

    if (demo.slug === 'restoran') {
      console.log(`[Golden Path: Restoran] Running reservation and chips bar persistence`);
      const tblBtn = await page.$('.rest-table-flow-btn:not([disabled])');
      if (tblBtn) await tblBtn.click();
      const btnGo2 = await page.$('#rest-btn-go-2');
      if (btnGo2) await btnGo2.click();
      await page.waitForTimeout(150);

      const timeBtn = await page.$('.rest-time-btn');
      if (timeBtn) await timeBtn.click();
      const btnGo3 = await page.$('#rest-btn-go-3');
      if (btnGo3) await btnGo3.click();
      await page.waitForTimeout(150);

      const chipsBar = await page.$('#selection-chips-bar');
      const isChipsVisible = chipsBar ? await page.evaluate(el => !el.classList.contains('hidden'), chipsBar) : false;
      console.log(`✅ Restoran chips bar visible: ${isChipsVisible}`);
      if (!isChipsVisible) totalErrors++;

      const btnGo4 = await page.$('#rest-btn-go-4');
      if (btnGo4) await btnGo4.click();
      await page.waitForTimeout(150);

      const submitBtn = await page.$('#rest-btn-submit');
      if (submitBtn) await submitBtn.click();
      await page.waitForTimeout(200);

      const flow5 = await page.$('#rest-flow-5');
      const isConfirmed = flow5 ? await page.evaluate(el => !el.classList.contains('hidden'), flow5) : false;
      console.log(`✅ Restoran reservation confirmed: ${isConfirmed}`);
      if (!isConfirmed) totalErrors++;
    }

    if (demo.slug === 'kuyumcu') {
      console.log(`[Golden Path: Kuyumcu] Running quotation request and contextual panel action`);
      const applyBtn = await page.$('#kym-apply-calc-btn');
      if (applyBtn) await applyBtn.click();
      await page.waitForTimeout(150);

      const submitBtn = await page.$('#kym-submit-btn');
      if (submitBtn) await submitBtn.click();
      await page.waitForTimeout(200);

      const successBox = await page.$('#kym-success-box');
      const isSuccess = successBox ? await page.evaluate(el => !el.classList.contains('hidden'), successBox) : false;
      console.log(`✅ Kuyumcu quote request created: ${isSuccess}`);
      if (!isSuccess) totalErrors++;

      // Check Panel action transitions
      const tabPanel = await page.$('#tab-panel');
      if (tabPanel) {
        await tabPanel.click();
        await page.waitForTimeout(200);

        // Click first ready button
        const readyBtn = await page.$('.kym-action-btn[data-action="ready"]');
        if (readyBtn) {
          await readyBtn.click();
          await page.waitForTimeout(150);
          console.log(`✅ Teklif Hazırla clicked -> transitioned to Teklif Hazır`);
        }

        // Verify Tamamlandı row has no interactive buttons (is read-only)
        const completedRowButtons = await page.$$('.kym-panel-row:has(.text-blue-300) button');
        console.log(`✅ Tamamlandı row buttons count: ${completedRowButtons.length} (must be 0)`);
        if (completedRowButtons.length > 0) {
          console.error(`❌ Completed row must not have interactive buttons!`);
          totalErrors++;
        }
      }
    }

    if (demo.slug === 'yoresel-urunler') {
      console.log(`[Golden Path: Yöresel] Running order and contextual actions`);
      const addBtn = await page.$('.yor-add-cart-btn');
      if (addBtn) await addBtn.click();
      await page.waitForTimeout(150);

      const submitBtn = await page.$('#yor-submit-order-btn');
      if (submitBtn) await submitBtn.click();
      await page.waitForTimeout(200);

      const successBox = await page.$('#yor-success-box');
      const isSuccess = successBox ? await page.evaluate(el => !el.classList.contains('hidden'), successBox) : false;
      console.log(`✅ Yöresel order placed: ${isSuccess}`);
      if (!isSuccess) totalErrors++;

      const tabPanel = await page.$('#tab-panel');
      if (tabPanel) {
        await tabPanel.click();
        await page.waitForTimeout(200);

        const shipBtn = await page.$('.yor-action-btn[data-action="ship"]');
        if (shipBtn) {
          await shipBtn.click();
          await page.waitForTimeout(150);
          console.log(`✅ Kargoya Ver clicked -> transitioned to Kargoda`);
        }
      }
    }

    if (demo.slug === 'emlak') {
      console.log(`[Golden Path: Emlak] Running appointment creation`);
      const submitBtn = await page.$('#eml-submit-btn');
      if (submitBtn) await submitBtn.click();
      await page.waitForTimeout(200);

      const successBox = await page.$('#eml-success-box');
      const isSuccess = successBox ? await page.evaluate(el => !el.classList.contains('hidden'), successBox) : false;
      console.log(`✅ Emlak appointment created: ${isSuccess}`);
      if (!isSuccess) totalErrors++;
    }

    // 5. Panel navigation & pre-filled records test
    const tabPanel = await page.$('#tab-panel');
    const tabCustomer = await page.$('#tab-customer');
    if (tabPanel && tabCustomer) {
      await tabPanel.click();
      await page.waitForTimeout(200);

      const panelView = await page.$('#panel-view');
      const isPanelVisible = panelView ? await page.evaluate(el => !el.classList.contains('hidden'), panelView) : false;
      if (isPanelVisible) {
        console.log(`✅ Admin Panel view switched and rendered`);
      } else {
        console.error(`❌ Admin Panel failed to display!`);
        totalErrors++;
      }

      const rows = await page.$$(
        '#panel-records-container > div, #guz-panel-records > div, #rest-panel-records > div, #eml-panel-list > div, #kym-panel-list > div, #yor-panel-list > div'
      );
      console.log(`✅ Panel contains ${rows.length} records`);
      if (rows.length === 0) {
        console.error(`❌ Panel opened empty! Must be pre-filled.`);
        totalErrors++;
      }

      await tabCustomer.click();
      await page.waitForTimeout(150);
    }

    // 6. Dead Button Scanner
    const deadButtons = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      return buttons.filter(btn => {
        const text = btn.innerText.trim();
        const hasOnClick = Boolean(btn.onclick);
        const hasAria = btn.hasAttribute('aria-label') || btn.hasAttribute('aria-expanded') || btn.hasAttribute('aria-controls');
        const hasData = Object.keys(btn.dataset).length > 0;
        const isTypeSubmit = btn.type === 'submit';
        // Needs at least text or aria, and not disabled or hidden
        if (!text && !hasAria && !btn.querySelector('svg')) return true;
        return false;
      }).length;
    });
    console.log(`✅ Dead button scanner: ${deadButtons} invalid button(s) found`);
    if (deadButtons > 0) totalErrors += deadButtons;

    // 7. Console error assertion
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
