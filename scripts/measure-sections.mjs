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

function startServer(port = 4399) {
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
  const server = await startServer(4399);
  let browser;
  try {
    try {
      browser = await chromium.launch({ channel: 'chrome' });
    } catch {
      browser = await chromium.launch({ channel: 'msedge' });
    }
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    await page.goto('http://localhost:4399/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const heights = await page.evaluate(() => {
      const sections = Array.from(document.querySelectorAll('section, footer'));
      return sections.map(s => {
        const container = s.querySelector('.max-w-7xl') || s.children[0];
        const children = container ? Array.from(container.children).map(c => ({
          tag: c.tagName,
          h: c.offsetHeight
        })) : [];
        return {
          id: s.id || s.tagName.toLowerCase(),
          offsetHeight: s.offsetHeight,
          children
        };
      });
    });

    const bodyHeight = await page.evaluate(() => document.body.scrollHeight);
    const viewportHeight = 844;
    const viewports = (bodyHeight / viewportHeight).toFixed(2);
    console.log(`📱 Mobile scrollHeight: ${bodyHeight}px (${viewports} viewports)`);
    console.log('Sections:');
    heights.forEach(h => {
      console.log(` - ${h.id}: ${h.offsetHeight}px`, h.offsetHeight > 700 ? h.children : '');
    });
    if (bodyHeight <= 6752) {
      console.log('✅ PASS: Mobile height is within budget (<= 8 viewports / 6752px)');
    } else {
      console.log(`⚠️ OVER BUDGET by ${bodyHeight - 6752}px (${(viewports - 8).toFixed(2)} viewports)`);
    }
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

run();

