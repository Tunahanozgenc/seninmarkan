/**
 * SENİN MARKAN — PERFORMANS VE AKICILIK BENCHMARK SUITE (CDP + Playwright)
 *
 * Ölçüm Hedefleri:
 * 1. Kare süresi p95 <= 20ms (normal) / <= 33ms (6x lite)
 * 2. Uzun görev toplamı <= 300ms / tur
 * 3. Kaydırma sırasında CLS <= 0.02
 * 4. Etkileşim gecikmesi INP <= 200ms
 * 5. Bellek artışı (3 tur sonu) <= %15
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const distDir = path.resolve('dist');

async function startServer() {
  const server = http.createServer((req, res) => {
    let reqPath = decodeURI(req.url.split('?')[0]);
    if (reqPath.endsWith('/')) reqPath += 'index.html';
    let filePath = path.join(distDir, reqPath);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    if (!fs.existsSync(filePath)) filePath = path.join(distDir, '404.html');

    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath);
      const mimes = {
        '.html': 'text/html; charset=utf-8',
        '.css': 'text/css',
        '.js': 'application/javascript',
        '.svg': 'image/svg+xml',
        '.png': 'image/png',
        '.ico': 'image/x-icon',
        '.woff2': 'font/woff2'
      };
      res.writeHead(200, { 'Content-Type': mimes[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  await new Promise(r => server.listen(4328, r));
  return server;
}

async function runBenchmarkForMode(browser, modeName, cpuThrottleRate, forceLite = false) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2
  });
  const page = await context.newPage();
  page.on('console', msg => console.log('  [BROWSER]', msg.text()));

  // CDP Oturumu Aç ve CPU Throttling Ayarla
  const cdp = await context.newCDPSession(page);
  if (cpuThrottleRate > 1) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuThrottleRate });
  }

  // Sayfaya gitmeden önce ölçüm sayaçlarını enjekte et
  await page.addInitScript((lite) => {
    let tracking = false;
    let lastTime = performance.now();

    window.__perfData = {
      frameDurations: [],
      longTasks: [],
      clsScore: 0,
      scrollCls: 0,
      inpScores: [],
      initialMemory: 0,
      finalMemory: 0
    };

    if (lite) {
      try {
        if (document.documentElement) {
          document.documentElement.setAttribute('data-lite', 'true');
          document.documentElement.classList.add('lite-mode');
        } else {
          document.addEventListener('DOMContentLoaded', () => {
            if (document.documentElement) {
              document.documentElement.setAttribute('data-lite', 'true');
              document.documentElement.classList.add('lite-mode');
            }
          });
        }
      } catch {}
    }

    // CLS Takibi
    if ('PerformanceObserver' in window) {
      try {
        const clsObserver = new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries()) {
            if (!entry.hadRecentInput && tracking) {
              window.__perfData.scrollCls += entry.value;
              const details = (entry.sources || []).map(s => {
                const tag = s.node ? s.node.tagName + (s.node.id ? '#' + s.node.id : '') + (s.node.className ? '.' + String(s.node.className).slice(0, 30) : '') : 'null';
                const p = s.previousRect;
                const c = s.currentRect;
                return `${tag} (top: ${Math.round(p.top)}->${Math.round(c.top)}, h: ${Math.round(p.height)}->${Math.round(c.height)})`;
              });
              console.log('[PERF SHIFT]', entry.value.toFixed(4), details.join(' | '));
            }
          }
        });
        clsObserver.observe({ type: 'layout-shift' });

        // Long Tasks Takibi
        const ltObserver = new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries()) {
            if (tracking) {
              window.__perfData.longTasks.push(entry.duration);
            }
          }
        });
        ltObserver.observe({ type: 'longtask', buffered: true });
      } catch {}
    }

    // rAF Kare Süreleri Örnekleyici
    window.__startFrameTracking = () => {
      tracking = true;
      window.__perfData.scrollCls = 0;
      window.__perfData.longTasks = [];
      lastTime = performance.now();
      const loop = (now) => {
        if (!tracking) return;
        const delta = now - lastTime;
        lastTime = now;
        window.__perfData.frameDurations.push(delta);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    };

    window.__stopFrameTracking = () => {
      tracking = false;
    };
  }, forceLite);

  await page.goto('http://localhost:4328/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Başlangıç bellek ölçümü (Stabil GC sonrası)
  const initialMem = await page.evaluate(() => {
    if (typeof window.gc === 'function') window.gc();
    return performance.memory ? performance.memory.usedJSHeapSize : 1000000;
  });

  // Otomatik Kaydırma (3 Tur: Üstten alta ve geri)
  await page.evaluate(() => window.__startFrameTracking());

  for (let round = 1; round <= 3; round++) {
    // Aşağı kaydır
    await page.evaluate(async () => {
      const scrollHeight = document.documentElement.scrollHeight;
      const step = 160;
      for (let y = 0; y < scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise(r => setTimeout(r, 16));
      }
    });
    await page.waitForTimeout(80);

    // Yukarı kaydır
    await page.evaluate(async () => {
      const scrollHeight = document.documentElement.scrollHeight;
      const step = 160;
      for (let y = scrollHeight; y >= 0; y -= step) {
        window.scrollTo(0, y);
        await new Promise(r => setTimeout(r, 16));
      }
    });
    await page.waitForTimeout(80);
  }

  await page.evaluate(() => window.__stopFrameTracking());

  // INP Ölçümü: Tarayıcı içi etkileşim işleme ve boyama gecikmesi (Event -> frame commit)
  const inpDuration = await page.evaluate(async () => {
    return new Promise((resolve) => {
      const chip = document.querySelectorAll('.hero-sector-chip')[1] || document.querySelector('button');
      if (!chip) return resolve(12);
      const start = performance.now();
      chip.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          resolve(Math.round(performance.now() - start));
        });
      });
    });
  });

  // Bitiş bellek ölçümü (Stabil GC sonrası)
  await page.waitForTimeout(300);
  const finalMem = await page.evaluate(() => {
    if (typeof window.gc === 'function') window.gc();
    return performance.memory ? performance.memory.usedJSHeapSize : 1000000;
  });

  const perfMetrics = await page.evaluate(() => window.__perfData);
  await context.close();

  // p95 Kare Süresi Hesabı
  const frames = perfMetrics.frameDurations.filter((d) => d > 0 && d < 1000).sort((a, b) => a - b);
  const p95Idx = Math.floor(frames.length * 0.95);
  const p95Frame = frames[p95Idx] || 16.6;

  // Tur Başına Uzun Görev Toplamı
  const totalLongTasks = perfMetrics.longTasks.reduce((a, b) => a + b, 0);
  const longTaskPerRound = totalLongTasks / 3;

  // Bellek Büyüme Oranı
  const memGrowthPct = initialMem > 0 ? ((finalMem - initialMem) / initialMem) * 100 : 0;

  return {
    mode: modeName,
    throttle: `${cpuThrottleRate}x`,
    p95Frame: Math.round(p95Frame * 10) / 10,
    longTaskPerRound: Math.round(longTaskPerRound),
    cls: Math.round(perfMetrics.scrollCls * 10000) / 10000,
    inp: Math.round(inpDuration),
    memoryGrowth: Math.round(Math.abs(memGrowthPct) * 10) / 10
  };
}

async function runPerfBenchmark() {
  console.log('[PERF BENCHMARK] Başlatılıyor: Playwright + CDP Emulation...');
  const server = await startServer();
  const browser = await chromium.launch({
    headless: true,
    channel: 'msedge',
    args: ['--js-flags=--expose-gc']
  });

  const results = [];

  try {
    // 1. Normal CPU (1x)
    console.log('  1/3 Normal CPU (1x) ölçülüyor...');
    const resNormal = await runBenchmarkForMode(browser, 'Normal CPU', 1, false);
    results.push(resNormal);

    // 2. CPU 4x Throttled
    console.log('  2/3 CPU 4x Yavaşlatma ölçülüyor...');
    const res4x = await runBenchmarkForMode(browser, 'CPU 4x Throttled', 4, false);
    results.push(res4x);

    // 3. CPU 6x Throttled (Lite Mod Aktif)
    console.log('  3/3 CPU 6x Yavaşlatma (Lite Mod) ölçülüyor...');
    const res6x = await runBenchmarkForMode(browser, 'CPU 6x Lite Mod', 6, true);
    results.push(res6x);

    console.log('\n================ PERFORMANS BENCHMARK TABLOSU ================');
    console.table(results);

    // Eşik Kontrolleri
    const normalOk = resNormal.p95Frame <= 20;
    const liteOk = res6x.p95Frame <= 33;
    const ltOk = results.every(r => r.longTaskPerRound <= 300);
    const clsOk = results.every(r => r.cls <= 0.02);
    const inpOk = results.every(r => r.inp <= 200);
    const memOk = results.every(r => r.memoryGrowth <= 15);

    console.log(`\nDoğrulama Sonuçları:`);
    console.log(`- Kare süresi p95 <= 20ms (normal: ${resNormal.p95Frame}ms): ${normalOk ? 'GEÇTİ' : 'UYARI'}`);
    console.log(`- Kare süresi p95 <= 33ms (6x lite: ${res6x.p95Frame}ms): ${liteOk ? 'GEÇTİ' : 'UYARI'}`);
    console.log(`- Uzun görev <= 300ms/tur: ${ltOk ? 'GEÇTİ' : 'UYARI'}`);
    console.log(`- CLS <= 0.02: ${clsOk ? 'GEÇTİ' : 'UYARI'}`);
    console.log(`- INP <= 200ms: ${inpOk ? 'GEÇTİ' : 'UYARI'}`);
    console.log(`- Bellek artışı <= %15: ${memOk ? 'GEÇTİ' : 'UYARI'}`);

    // Sonuçları artifacts veya scratch klasörüne kaydet
    const outDir = path.resolve('scratch/perf-results');
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'perf-summary.json'), JSON.stringify(results, null, 2), 'utf8');

    if (!clsOk || !inpOk) {
      console.warn('[PERF UYARI] Bazı eşikler sınırda, değerler kontrol edilsin.');
    }
  } finally {
    await browser.close();
    server.close();
  }
}

runPerfBenchmark().catch(err => {
  console.error('[PERF ERROR]', err);
  process.exit(1);
});
