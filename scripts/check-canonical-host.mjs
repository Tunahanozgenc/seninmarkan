import fs from 'node:fs';
import path from 'node:path';

/**
 * SENİN MARKAN — CANONICAL & ALAN ADI ERİŞİLEBİLİRLİK GÜVENCESİ
 *
 * Kontroller:
 * 1. dist/index.html içindeki canonical, og:url, og:image host'unu çıkarır.
 * 2. robots.txt içindeki sitemap host'unu çıkarır.
 * 3. Alan adının canlıda HTTP 200 döndürdüğünü doğrular (HEAD/GET).
 * 4. Alan adı erişilemezse (örn. bağlanmamış seninmarkan.com) derlemeyi FAIL eder.
 */

export async function checkCanonicalHost(options = {}) {
  const { distDir = 'dist', skipNetwork = false } = options;
  console.log('🔍 [CANONICAL GUARD] Alan adı ve canonical tutarlılığı doğrulanıyor...');

  const indexPath = path.resolve(distDir, 'index.html');
  const robotsPath = path.resolve(distDir, 'robots.txt');

  if (!fs.existsSync(indexPath)) {
    throw new Error(`index.html bulunamadı: ${indexPath}. Lütfen önce 'npm run build' çalıştırın.`);
  }

  const indexHtml = fs.readFileSync(indexPath, 'utf8');
  const robotsTxt = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, 'utf8') : '';

  // Canonical regex
  const canonicalMatch = indexHtml.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  const ogUrlMatch = indexHtml.match(/<meta\s+property="og:url"\s+content="([^"]+)"/i);
  const ogImageMatch = indexHtml.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);
  const sitemapMatch = robotsTxt.match(/Sitemap:\s*([^\s]+)/i);

  if (!canonicalMatch) throw new Error("index.html içinde <link rel='canonical'> bulunamadı!");
  if (!ogUrlMatch) throw new Error("index.html içinde <meta property='og:url'> bulunamadı!");
  if (!ogImageMatch) throw new Error("index.html içinde <meta property='og:image'> bulunamadı!");

  const canonicalUrl = canonicalMatch[1];
  const ogUrl = ogUrlMatch[1];
  const ogImage = ogImageMatch[1];
  const sitemapUrl = sitemapMatch ? sitemapMatch[1] : '';

  console.log(`  ✓ Canonical: ${canonicalUrl}`);
  console.log(`  ✓ og:url:    ${ogUrl}`);
  console.log(`  ✓ og:image:  ${ogImage}`);
  if (sitemapUrl) console.log(`  ✓ Sitemap:   ${sitemapUrl}`);

  const canonicalHost = new URL(canonicalUrl).origin;
  const ogHost = new URL(ogUrl).origin;
  const ogImageHost = new URL(ogImage).origin;

  if (canonicalHost !== ogHost || canonicalHost !== ogImageHost) {
    throw new Error(`Alan adı tutarsızlığı: canonical=${canonicalHost}, og:url=${ogHost}, og:image=${ogImageHost}`);
  }

  if (sitemapUrl) {
    const sitemapHost = new URL(sitemapUrl).origin;
    if (sitemapHost !== canonicalHost) {
      throw new Error(`Robots sitemap host'u (${sitemapHost}) canonical host ile (${canonicalHost}) uyuşmuyor!`);
    }
  }

  // Canlı HTTP 200 Doğrulaması
  if (!skipNetwork) {
    console.log(`  🌐 Canlı erişim testi yapılıyor: ${canonicalHost} ...`);
    try {
      const res = await fetch(canonicalHost + '/', {
        method: 'HEAD',
        headers: { 'User-Agent': 'SeninMarkan-CanonicalGuard/1.0' },
        signal: AbortSignal.timeout(8000)
      });

      if (res.status !== 200) {
        throw new Error(`Canlı adres HTTP ${res.status} döndürdü (Beklenen: 200): ${canonicalHost}`);
      }
      console.log(`  ✓ Canlı adres erişilebilir ve HTTP 200 döndürdü: ${canonicalHost}`);
    } catch (e) {
      // Ağ hatası veya DNS çözülememe durumunda
      throw new Error(`CANONICAL GUARD FAIL: Alan adı erişilemez veya DNS çözümlenemiyor (${canonicalHost}): ${e.message}`);
    }
  }

  console.log('🎉 [CANONICAL GUARD BAŞARILI] Canonical, og:url, og:image, sitemap ve robots host uyumlu ve erişilebilir.\n');
  return true;
}

if (process.argv[1]?.endsWith('check-canonical-host.mjs')) {
  const skipNet = process.argv.includes('--skip-network');
  checkCanonicalHost({ skipNetwork: skipNet }).catch((err) => {
    console.error(`❌ [CANONICAL GUARD FAIL] ${err.message}`);
    process.exit(1);
  });
}
