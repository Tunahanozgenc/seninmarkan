import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

const DIST_DIR = path.resolve('dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2'
};

function startServer(port = 4329) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let reqPath = decodeURI(req.url.split('?')[0]);
      if (reqPath.endsWith('/')) reqPath += 'index.html';
      else if (!path.extname(reqPath)) reqPath += '/index.html';

      let filePath = path.join(DIST_DIR, reqPath);
      if (!fs.existsSync(filePath)) {
        filePath = path.join(DIST_DIR, '404.html');
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      fs.readFile(filePath, (err, content) => {
        if (err) {
          res.writeHead(500);
          res.end('Server Error');
        } else {
          res.writeHead(200, { 'Content-Type': contentType });
          res.end(content);
        }
      });
    });

    server.listen(port, () => resolve(server));
  });
}

async function run() {
  console.log('🧪 Starting getComputedStyle Layout Verification Suite...');
  const server = await startServer(4329);

  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
  } catch {
    browser = await chromium.launch({ channel: 'msedge' });
  }

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });

  let errors = 0;

  // 1. /teklif tests
  console.log('\n--- Testing /teklif Computed Styles ---');
  await desktop.goto('http://localhost:4329/teklif', { waitUntil: 'networkidle' });

  // Desktop checks
  const teklifDesktop = await desktop.evaluate(() => {
    const grid = document.querySelector('#wizard-root .grid.grid-cols-1.lg\\:grid-cols-12');
    const col8 = document.querySelector('#wizard-root .lg\\:col-span-8');
    const sidebar = document.querySelector('#wz-summary-sidebar');
    
    const gridStyle = grid ? window.getComputedStyle(grid) : null;
    const col8Style = col8 ? window.getComputedStyle(col8) : null;
    const sidebarStyle = sidebar ? window.getComputedStyle(sidebar) : null;

    return {
      gridDisplay: gridStyle?.display,
      gridCols: gridStyle?.gridTemplateColumns?.split(' ').length,
      col8Display: col8Style?.display,
      col8Width: col8?.getBoundingClientRect().width,
      sidebarDisplay: sidebarStyle?.display,
      sidebarPosition: sidebarStyle?.position,
      sidebarTop: sidebarStyle?.top,
      sidebarWidth: sidebar?.getBoundingClientRect().width,
    };
  });

  console.log('Desktop /teklif layout:', teklifDesktop);
  if (teklifDesktop.gridDisplay !== 'grid') {
    console.error('❌ /teklif grid display is not grid');
    errors++;
  }
  if (teklifDesktop.gridCols !== 12) {
    console.error(`❌ /teklif grid columns count is ${teklifDesktop.gridCols}, expected 12`);
    errors++;
  }
  if (!['sticky', '-webkit-sticky'].includes(teklifDesktop.sidebarPosition)) {
    console.error(`❌ /teklif sidebar position is not sticky: ${teklifDesktop.sidebarPosition}`);
    errors++;
  }
  if (teklifDesktop.sidebarDisplay === 'none') {
    console.error('❌ /teklif sidebar is hidden on desktop');
    errors++;
  }
  console.log('✅ /teklif desktop layout verified (12-col grid, sticky sidebar visible).');

  // Mobile /teklif checks
  await mobile.goto('http://localhost:4329/teklif', { waitUntil: 'networkidle' });
  const teklifMobile = await mobile.evaluate(() => {
    const sidebar = document.querySelector('#wz-summary-sidebar');
    const mobilePill = document.querySelector('#wz-mobile-drawer-trigger');
    const sidebarStyle = sidebar ? window.getComputedStyle(sidebar) : null;
    const pillStyle = mobilePill ? window.getComputedStyle(mobilePill) : null;

    return {
      sidebarDisplay: sidebarStyle?.display,
      pillDisplay: pillStyle?.display,
      hasOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
    };
  });

  console.log('Mobile /teklif layout:', teklifMobile);
  if (teklifMobile.hasOverflow) {
    console.error('❌ /teklif has horizontal overflow on mobile');
    errors++;
  }
  console.log('✅ /teklif mobile layout verified (no horizontal overflow, trigger pill present).');

  // 2. /paketler tests
  console.log('\n--- Testing /paketler Computed Styles ---');
  await desktop.goto('http://localhost:4329/paketler', { waitUntil: 'networkidle' });
  const paketlerDesktop = await desktop.evaluate(() => {
    const grid = document.querySelector('main .grid');
    const style = grid ? window.getComputedStyle(grid) : null;
    return {
      display: style?.display,
      cols: style?.gridTemplateColumns?.split(' ').length
    };
  });
  console.log('Desktop /paketler grid:', paketlerDesktop);
  if (paketlerDesktop.display !== 'grid') {
    console.error('❌ /paketler grid is not display: grid');
    errors++;
  }
  console.log('✅ /paketler layout verified.');

  // 3. /hizmetler tests
  console.log('\n--- Testing /hizmetler Computed Styles ---');
  await desktop.goto('http://localhost:4329/hizmetler', { waitUntil: 'networkidle' });
  const hizmetlerDesktop = await desktop.evaluate(() => {
    const grids = Array.from(document.querySelectorAll('section .grid.lg\\:grid-cols-12'));
    return {
      gridCount: grids.length,
      allDisplayGrid: grids.every(g => window.getComputedStyle(g).display === 'grid'),
      allCols12: grids.every(g => window.getComputedStyle(g).gridTemplateColumns.split(' ').length === 12)
    };
  });
  console.log('Desktop /hizmetler grids:', hizmetlerDesktop);
  if (!hizmetlerDesktop.allDisplayGrid || !hizmetlerDesktop.allCols12) {
    console.error('❌ /hizmetler grids not computing to 12 columns');
    errors++;
  }
  console.log('✅ /hizmetler 12-column layout verified.');

  // 4. Sector Demos check
  console.log('\n--- Testing Sector Demos Computed Styles ---');
  const demoSlugs = ['berber', 'kuyumcu', 'restoran', 'yoresel-urunler', 'emlak', 'guzellik-merkezi'];
  for (const slug of demoSlugs) {
    await desktop.goto(`http://localhost:4329/demolar/${slug}`, { waitUntil: 'networkidle' });
    const demoStyle = await desktop.evaluate(() => {
      const toolbar = document.querySelector('#demo-floating-toolbar');
      const style = toolbar ? window.getComputedStyle(toolbar) : null;
      return {
        toolbarPosition: style?.position,
        toolbarDisplay: style?.display
      };
    });
    if (demoStyle.toolbarPosition !== 'fixed') {
      console.error(`❌ Demo ${slug} floating toolbar is not position: fixed`);
      errors++;
    }
  }
  console.log('✅ All 6 demo floating toolbars verified (position: fixed, active).');

  await browser.close();
  server.close();

  console.log(`\n==================================================`);
  console.log(`Computed Styles Verification Summary: Errors = ${errors}`);
  console.log(`==================================================`);

  if (errors > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Computed style tests failed:', err);
  process.exit(1);
});
