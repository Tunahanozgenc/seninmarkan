import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

async function testPhase1Logo() {
  console.log('[PHASE 1 VERIFICATION] Starting Logo & Brand Integration Suite...');

  // 1. Files existence & integrity
  const requiredBrandFiles = [
    'public/favicon.svg',
    'public/favicon.ico',
    'public/apple-touch-icon.png',
    'public/icon-192.png',
    'public/icon-512.png',
    'public/icon-maskable-512.png',
    'public/og-image.png',
    'docs/BRAND.md',
    'brand-src/logo-icon.svg',
    'brand-src/logo-horizontal.svg'
  ];

  for (const f of requiredBrandFiles) {
    if (!fs.existsSync(f)) {
      throw new Error(`Missing required brand file: ${f}`);
    }
  }
  console.log('  [OK] All required brand files exist.');

  // 2. Check no astro/vercel references in dist/
  const distDir = path.resolve('dist');
  function scanDist(dir) {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, item.name);
      if (item.isDirectory()) {
        scanDist(full);
      } else if (item.isFile() && item.name.endsWith('.html')) {
        const content = fs.readFileSync(full, 'utf8');
        if (/meta\s+name=["']generator["']/i.test(content)) {
          throw new Error(`Astro generator meta tag found in ${item.name}`);
        }
        if (content.includes('/_astro/')) {
          throw new Error(`/_astro/ asset path found in ${item.name}`);
        }
        if (content.includes('vercel.app')) {
          throw new Error(`vercel.app found in ${item.name}`);
        }
      }
    }
  }
  scanDist(distDir);
  console.log('  [OK] Zero astro/vercel traces in dist/ HTML files (build.assets: assets, zero generator, zero vercel.app).');

  const http = await import('node:http');
  const server = http.createServer((req, res) => {
    let reqPath = decodeURI(req.url.split('?')[0]);
    if (reqPath.endsWith('/')) reqPath += 'index.html';
    else if (!path.extname(reqPath)) reqPath += '/index.html';
    let cleanPath = reqPath.replace(/^\/+/, '');
    let filePath = path.join(distDir, cleanPath);
    if (!fs.existsSync(filePath)) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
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
      '.woff': 'font/woff',
      '.ttf': 'font/ttf',
      '.json': 'application/json',
      '.webmanifest': 'application/manifest+json'
    };
    res.writeHead(200, { 'Content-Type': mimes[ext] || 'application/octet-stream' });
    res.end(fs.readFileSync(filePath));
  });

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  console.log(`  [OK] Preview server started on port ${port}`);

  console.log('  -> Launching Chrome browser...');
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      channel: 'chrome',
      args: ['--headless=new', '--disable-gpu', '--no-sandbox']
    });
  } catch {
    browser = await chromium.launch({
      headless: true,
      channel: 'msedge',
      args: ['--headless=new', '--disable-gpu', '--no-sandbox']
    });
  }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  console.log('  -> Navigating to page...');

  try {
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);

    console.log('Page Title:', await page.title());
    console.log('.sm-logo-group count:', await page.locator('.sm-logo-group').count());
    console.log('#site-header count:', await page.locator('#site-header').count());
    if (await page.locator('.sm-logo-group').count() > 0) {
      console.log('.sm-logo-group isVisible:', await page.locator('.sm-logo-group').first().isVisible());
      console.log('.sm-logo-group boundingBox:', await page.locator('.sm-logo-group').first().boundingBox());
    }
    const headerLogo = page.locator('#site-header .sm-logo-group').first();
    await headerLogo.waitFor({ state: 'visible', timeout: 5000 });
    const logoBox = await headerLogo.boundingBox();
    console.log(`  [OK] Header logo rendered: ${Math.round(logoBox.width)}x${Math.round(logoBox.height)}px`);

    // Verify SVG arch and circle exist
    const archPath = headerLogo.locator('.sm-logo-arch-path');
    const dotCircle = headerLogo.locator('.sm-logo-dot-circle');
    const hasArch = await archPath.count();
    const hasDot = await dotCircle.count();
    if (hasArch === 0 || hasDot === 0) {
      throw new Error('Header logo missing arch path or dot circle');
    }
    console.log('  [OK] New arch path and fuchsia dot circle verified in header logo.');

    // Screenshot shots
    const shotsDir = path.resolve('scratch/phase1-shots');
    fs.mkdirSync(shotsDir, { recursive: true });

    await page.screenshot({ path: path.join(shotsDir, 'header-mobile-390.png'), animations: 'disabled' });

    // Desktop screenshot
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(shotsDir, 'header-desktop-1440.png'), animations: 'disabled' });

    console.log('  [OK] Screenshots saved to scratch/phase1-shots/');
  } finally {
    await browser.close();
    server.closeAllConnections?.();
    server.close();
  }

  console.log('[PHASE 1 VERIFICATION COMPLETE] All brand checks passed with 0 errors.\n');
  process.exit(0);
}

testPhase1Logo().catch(err => {
  console.error('[PHASE 1 FAIL]', err);
  process.exit(1);
});
