import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

describe('PWA & Service Worker Bütünlük Testleri', () => {
  const root = path.resolve(__dirname, '../..');

  it('public/sw.js geçerli, statik önbellek sürümüne sahip ve <= 3KB gzip boyutundadır', () => {
    const swPath = path.join(root, 'public/sw.js');
    expect(fs.existsSync(swPath)).toBe(true);

    const swContent = fs.readFileSync(swPath, 'utf8');
    const cacheMatch = swContent.match(/const\s+CACHE_NAME\s*=\s*['"](seninmarkan-v\d+)['"];/);
    expect(cacheMatch).not.toBeNull();
    expect(cacheMatch![1]).toMatch(/^seninmarkan-v\d+$/);

    // activate olayında eski önbelleklerin silinmesi doğrulaması
    expect(swContent).toContain('keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))');
    expect(swContent).toContain('/cevrimdisi');
    expect(swContent).toContain("req.mode === 'navigate'");

    // Gzip boyutu kontrolü
    const gzip = zlib.gzipSync(Buffer.from(swContent));
    expect(gzip.length).toBeLessThan(3072); // <= 3KB gzip bütçesi
  });

  it('public/site.webmanifest geçerli JSON ve PWA standartlarına uygundur', () => {
    const manifestPath = path.join(root, 'public/site.webmanifest');
    expect(fs.existsSync(manifestPath)).toBe(true);

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    expect(manifest.name).toBe('Senin Markan');
    expect(manifest.display).toBe('standalone');
    expect(manifest.start_url).toContain('/');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);

    const hasMaskable = manifest.icons.some((i: any) => i.purpose === 'maskable');
    expect(hasMaskable).toBe(true);
  });

  it('src/pages/cevrimdisi.astro çevrimdışı geri çekilme sayfası mevcuttur ve noindex içerir', () => {
    const offlinePath = path.join(root, 'src/pages/cevrimdisi.astro');
    expect(fs.existsSync(offlinePath)).toBe(true);

    const offlineContent = fs.readFileSync(offlinePath, 'utf8');
    expect(offlineContent).toContain('robots="noindex, nofollow"');
    expect(offlineContent).toContain('İnternet Bağlantınız Kesildi');
  });

  it('vercel.json CSP politikası worker-src ve manifest-src direktiflerini içerir', () => {
    const vercelPath = path.join(root, 'vercel.json');
    const vercelConfig = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));

    const allHeaders = vercelConfig.headers || [];
    const catchAllHeader = allHeaders.find((h: any) => h.source === '/(.*)');
    expect(catchAllHeader).toBeDefined();

    const csp = catchAllHeader.headers.find((hdr: any) => hdr.key === 'Content-Security-Policy');
    expect(csp).toBeDefined();
    expect(csp.value).toContain("worker-src 'self'");
    expect(csp.value).toContain("manifest-src 'self'");
  });
});
