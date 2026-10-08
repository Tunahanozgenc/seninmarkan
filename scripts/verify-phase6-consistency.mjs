import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const distDir = path.resolve('dist');
const outDir = path.resolve('scratch/phase6_all_pages');
const artifactDir = 'C:/Users/ozgen/.gemini/antigravity-ide/brain/a9e178b4-083a-441c-9ae1-efc52ba5b93b';

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
};

function startServer(port = 4329) {
  const server = http.createServer((req, res) => {
    let reqPath = decodeURI(req.url.split('?')[0]);
    if (reqPath.endsWith('/')) reqPath += 'index.html';
    else if (!path.extname(reqPath)) reqPath += '/index.html';

    let filePath = path.join(distDir, reqPath);
    if (!fs.existsSync(filePath)) filePath = path.join(distDir, '404.html');

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}

const routes = [
  { path: '/', slug: 'home' },
  { path: '/hizmetler', slug: 'hizmetler' },
  { path: '/paketler', slug: 'paketler' },
  { path: '/demolar', slug: 'demolar' },
  { path: '/surec', slug: 'surec' },
  { path: '/hakkimizda', slug: 'hakkimizda' },
  { path: '/iletisim', slug: 'iletisim' },
  { path: '/teklif', slug: 'teklif' },
  { path: '/sss', slug: 'sss' },
  { path: '/404', slug: '404' },
  { path: '/gizlilik', slug: 'gizlilik' },
  { path: '/kullanim-sartlari', slug: 'kullanim-sartlari' },
  { path: '/kvkk', slug: 'kvkk' },
  { path: '/cevrimdisi', slug: 'cevrimdisi' },
];

async function verifyConsistency() {
  console.log('🚀 Phase 6: Consistency Verification Starting Across All Routes...');
  const server = await startServer(4329);

  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    browser = await chromium.launch({ channel: 'msedge' });
  }

  const results = [];

  for (const r of routes) {
    console.log(`Checking route: ${r.path} (${r.slug})...`);

    // 1. Mobile (390x844)
    const mobCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true
    });
    const mobPage = await mobCtx.newPage();
    const mobConsoleErrors = [];
    mobPage.on('pageerror', (err) => mobConsoleErrors.push(err.message));

    await mobPage.goto(`http://localhost:4329${r.path}`, { waitUntil: 'domcontentloaded' });
    await mobPage.waitForTimeout(300);

    const mobOverflow = await mobPage.evaluate(() => {
      const docWidth = document.documentElement.scrollWidth;
      const winWidth = window.innerWidth;
      return docWidth > winWidth + 1; // 1px threshold for subpixels
    });

    const mobScreenshotPath = path.join(outDir, `${r.slug}-mobile-390.png`);
    await mobPage.screenshot({ path: mobScreenshotPath });

    // Copy key screenshots to artifacts
    if (['home', 'paketler', 'teklif', 'hizmetler'].includes(r.slug)) {
      const artPath = path.join(artifactDir, `phase6_${r.slug}_mobile_390.png`);
      fs.copyFileSync(mobScreenshotPath, artPath);
    }

    // 2. Desktop (1440x900)
    const deskCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const deskPage = await deskCtx.newPage();
    const deskConsoleErrors = [];
    deskPage.on('pageerror', (err) => deskConsoleErrors.push(err.message));

    await deskPage.goto(`http://localhost:4329${r.path}`, { waitUntil: 'domcontentloaded' });
    await deskPage.waitForTimeout(300);

    const deskOverflow = await deskPage.evaluate(() => {
      const docWidth = document.documentElement.scrollWidth;
      const winWidth = window.innerWidth;
      return docWidth > winWidth + 1;
    });

    const deskScreenshotPath = path.join(outDir, `${r.slug}-desktop-1440.png`);
    await deskPage.screenshot({ path: deskScreenshotPath });

    if (['home', 'paketler', 'teklif'].includes(r.slug)) {
      const artPath = path.join(artifactDir, `phase6_${r.slug}_desktop_1440.png`);
      fs.copyFileSync(deskScreenshotPath, artPath);
    }

    results.push({
      route: r.path,
      mobOverflow,
      deskOverflow,
      mobConsoleErrors: mobConsoleErrors.length,
      deskConsoleErrors: deskConsoleErrors.length
    });

    await mobCtx.close();
    await deskCtx.close();
  }

  // 3. Special checks on /paketler: "&" orphan wrapping & badge clipping
  console.log('Checking /paketler badge clipping & text layout...');
  const pkgCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pkgPage = await pkgCtx.newPage();
  await pkgPage.goto('http://localhost:4329/paketler', { waitUntil: 'domcontentloaded' });

  const pkgCheck = await pkgPage.evaluate(() => {
    const badges = Array.from(document.querySelectorAll('.badge'));
    let clippedCount = 0;
    badges.forEach((b) => {
      if (b.scrollWidth > b.clientWidth + 2) clippedCount++;
    });
    return { badgeCount: badges.length, clippedCount };
  });

  // 4. Special checks on /teklif: mobile summary pill & action bar clash
  console.log('Checking /teklif summary pill clash...');
  const qCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const qPage = await qCtx.newPage();
  await qPage.goto('http://localhost:4329/teklif', { waitUntil: 'domcontentloaded' });

  const qCheck = await qPage.evaluate(() => {
    const bar = document.getElementById('mobile-action-bar');
    const pill = document.getElementById('wz-mobile-drawer-btn');
    const barVisible = bar && !bar.classList.contains('bar-hidden') && window.getComputedStyle(bar).display !== 'none';
    const pillVisible = pill && window.getComputedStyle(pill).display !== 'none';
    let overlapping = false;
    if (barVisible && pillVisible) {
      const bRect = bar.getBoundingClientRect();
      const pRect = pill.getBoundingClientRect();
      overlapping = !(pRect.bottom < bRect.top || pRect.top > bRect.bottom);
    }
    return { barRendered: Boolean(bar), barVisible, pillVisible, overlapping };
  });

  await pkgCtx.close();
  await qCtx.close();
  await browser.close();
  server.close();

  console.log('\n--- PHASE 6 CONSISTENCY SCAN SUMMARY ---');
  console.table(results);
  console.log('Paketler Badge Check:', pkgCheck);
  console.log('Teklif Bar/Pill Clash Check:', qCheck);

  const anyOverflow = results.some((r) => r.mobOverflow || r.deskOverflow);
  const anyConsole = results.some((r) => r.mobConsoleErrors > 0 || r.deskConsoleErrors > 0);

  if (anyOverflow || anyConsole || pkgCheck.clippedCount > 0 || qCheck.overlapping) {
    console.error('❌ Phase 6 Consistency check found violations!');
    process.exit(1);
  } else {
    console.log('🎉 Phase 6 Consistency check 100% PASSED across all routes!');
  }
}

verifyConsistency().catch((err) => {
  console.error(err);
  process.exit(1);
});
