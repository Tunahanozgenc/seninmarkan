/**
 * SENİN MARKAN — ADAPTİF PERFORMANS KORUMASI (PerfGuard)
 *
 * Amaç ve Sorumluluk:
 * 1. Düşük donanımlı cihazları (RAM <= 4GB, CPU çekirdek <= 4, Veri Tasarrufu,
 *    Hareket Azaltma tercihi) ilk anda tespit edip lite moda geçirmek.
 * 2. İlk 2 saniyede rAF kare sürelerini ve uzun görevleri (long tasks > 100ms) örnekleyerek,
 *    kare süresi ortalaması > 24ms veya uzun görev >= 3 olduğunda sessizce
 *    Lite Mod (data-lite="true") tetiklemek.
 * 3. Gzip boyutu <= 1KB tutulur; sıfır harici bağımlılık, sıfır çerez/depolama.
 */

export function isLiteMode(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.getAttribute('data-lite') === 'true' ||
    document.documentElement.classList.contains('lite-mode');
}

export function enableLiteMode(): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-lite', 'true');
  document.documentElement.classList.add('lite-mode');
  // Bileşenlerin anlık adapte olması için özel olay
  window.dispatchEvent(new CustomEvent('sm:perf-lite-activated'));
}

export function initPerfGuard(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // 1. Donanım ve Kullanıcı Tercihleri Ön Kontrolü
  const nav = navigator as any;
  const isLowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
  const isLowCores = typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4;
  const isSaveData = !!(nav.connection && nav.connection.saveData);
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (isLowMemory || isLowCores || isSaveData || prefersReduced) {
    enableLiteMode();
    return;
  }

  // 2. PerformanceObserver ile Uzun Görev (Long Task > 100ms) Takibi
  let longTaskCount = 0;
  let po: PerformanceObserver | null = null;

  if (typeof PerformanceObserver !== 'undefined' &&
      PerformanceObserver.supportedEntryTypes &&
      PerformanceObserver.supportedEntryTypes.includes('longtask')) {
    try {
      po = new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          if (entry.duration >= 100) {
            longTaskCount++;
            if (longTaskCount >= 3) {
              enableLiteMode();
              if (po) po.disconnect();
              return;
            }
          }
        }
      });
      po.observe({ entryTypes: ['longtask'] });
    } catch {
      // Tarayıcı desteklemiyorsa sessizce devam edilir
    }
  }

  // 3. İlk 2 Saniye Boyunca rAF Kare Örnekleme (FPS / Kare Süresi Analizi)
  const startTime = performance.now();
  let lastFrameTime = startTime;
  let totalDelta = 0;
  let frameCount = 0;
  let rafId: number;

  function sampleFrame(now: number) {
    const delta = now - lastFrameTime;
    lastFrameTime = now;

    // İlk kare sıçramasını hariç tut
    if (frameCount > 0) {
      totalDelta += delta;
      if (delta >= 100) {
        longTaskCount++;
        if (longTaskCount >= 3) {
          enableLiteMode();
          if (po) po.disconnect();
          return;
        }
      }
    }
    frameCount++;

    const elapsed = now - startTime;
    if (elapsed < 2000) {
      rafId = requestAnimationFrame(sampleFrame);
    } else {
      // 2 saniye tamamlandı, ortalama kare süresi hesabı
      if (po) po.disconnect();
      const avgFrameTime = frameCount > 1 ? totalDelta / (frameCount - 1) : 16.6;
      if (avgFrameTime > 24) {
        enableLiteMode();
      }
    }
  }

  rafId = requestAnimationFrame(sampleFrame);

  // Sayfa gizlendiğinde veya temizlendiğinde dinleyicileri iptal et
  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(rafId);
    if (po) po.disconnect();
  }, { once: true, passive: true });
}

// Otomatik başlatma (istemci tarafı)
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPerfGuard, { once: true });
  } else {
    initPerfGuard();
  }
}
