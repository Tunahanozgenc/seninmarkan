import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

/**
 * SENİN MARKAN — MERKEZİ MARKA ÜRETİM PİPELİNE'I (`npm run brand`)
 *
 * Kaynak: `public/brand-src/`
 * Hedef: `public/`
 *
 * Üretilen Varlıklar:
 * 1. favicon.svg (Vektör favicon)
 * 2. favicon.ico (16, 32, 48px çoklu boyutlu standart ICO)
 * 3. apple-touch-icon.png (180x180, opak zeminli)
 * 4. icon-192.png (192x192 PWA standalone ikonu)
 * 5. icon-512.png (512x512 PWA splash & launcher ikonu)
 * 6. icon-maskable-512.png (512x512 Android %80 güvenli alan maskable ikon)
 * 7. og-image.png (1200x630 kurumsal sosyal paylaşım görseli)
 */

const BRAND_SRC = path.resolve('public/brand-src');
const PUBLIC_DIR = path.resolve('public');

function createIcoFromPngs(pngBuffers, sizes) {
  const count = pngBuffers.length;
  // Header: 6 bytes
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // image type (1 = icon)
  header.writeUInt16LE(count, 4); // count

  let offset = 6 + count * 16;
  const entries = [];

  for (let i = 0; i < count; i++) {
    const size = sizes[i];
    const buf = pngBuffers[i];
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
    entry.writeUInt8(0, 2); // color count
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(buf.length, 8); // image size in bytes
    entry.writeUInt32LE(offset, 12); // image data offset
    entries.push(entry);
    offset += buf.length;
  }

  return Buffer.concat([header, ...entries, ...pngBuffers]);
}

export async function buildBrandAssets() {
  console.log('🎨 [BRAND PIPELINE] Marka varlıkları derleniyor...');

  if (!fs.existsSync(BRAND_SRC)) {
    throw new Error(`brand-src dizini bulunamadı: ${BRAND_SRC}`);
  }

  const faviconSvgPath = path.join(BRAND_SRC, 'logo-favicon.svg');
  const appIconSvgPath = path.join(BRAND_SRC, 'logo-app-icon.svg');
  const maskableSvgPath = path.join(BRAND_SRC, 'logo-maskable.svg');

  // 1. favicon.svg
  fs.copyFileSync(faviconSvgPath, path.join(PUBLIC_DIR, 'favicon.svg'));
  console.log('  ✓ favicon.svg güncellendi');

  // 2. favicon.ico (16, 32, 48px)
  const icoSvg = fs.readFileSync(faviconSvgPath);
  const [png16, png32, png48] = await Promise.all([
    sharp(icoSvg).resize(16, 16).png().toBuffer(),
    sharp(icoSvg).resize(32, 32).png().toBuffer(),
    sharp(icoSvg).resize(48, 48).png().toBuffer()
  ]);
  const icoBuffer = createIcoFromPngs([png16, png32, png48], [16, 32, 48]);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon.ico'), icoBuffer);
  console.log('  ✓ favicon.ico (16/32/48px) oluşturuldu');

  // 3. apple-touch-icon.png (180x180, opak zemin)
  const appSvg = fs.readFileSync(appIconSvgPath);
  await sharp(appSvg)
    .resize(180, 180)
    .png({ quality: 100 })
    .toFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'));
  console.log('  ✓ apple-touch-icon.png (180x180) oluşturuldu');

  // 4. icon-192.png
  await sharp(appSvg)
    .resize(192, 192)
    .png({ quality: 100 })
    .toFile(path.join(PUBLIC_DIR, 'icon-192.png'));
  console.log('  ✓ icon-192.png (192x192) oluşturuldu');

  // 5. icon-512.png
  await sharp(appSvg)
    .resize(512, 512)
    .png({ quality: 100 })
    .toFile(path.join(PUBLIC_DIR, 'icon-512.png'));
  console.log('  ✓ icon-512.png (512x512) oluşturuldu');

  // 6. icon-maskable-512.png (%80 güvenli alan)
  const maskableSvg = fs.readFileSync(maskableSvgPath);
  await sharp(maskableSvg)
    .resize(512, 512)
    .png({ quality: 100 })
    .toFile(path.join(PUBLIC_DIR, 'icon-maskable-512.png'));
  console.log('  ✓ icon-maskable-512.png (512x512 maskable) oluşturuldu');

  // 7. og-image.png (1200x630, logo + tek net cümle)
  const ogSvgTemplate = `
  <svg width="1200" height="630" viewBox="0 0 1200 630" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="og-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#060912" />
        <stop offset="52%" stop-color="#0B1120" />
        <stop offset="100%" stop-color="#060912" />
      </linearGradient>
      <linearGradient id="og-gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F6D58E" />
        <stop offset="55%" stop-color="#E5A94C" />
        <stop offset="100%" stop-color="#B87A20" />
      </linearGradient>
      <linearGradient id="og-steel" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#3B82F6" stop-opacity="0.7" />
        <stop offset="100%" stop-color="#E5A94C" />
      </linearGradient>
      <radialGradient id="og-glow" cx="50%" cy="28%" r="52%">
        <stop offset="0%" stop-color="#E5A94C" stop-opacity="0.22" />
        <stop offset="55%" stop-color="#3B82F6" stop-opacity="0.08" />
        <stop offset="100%" stop-color="#060912" stop-opacity="0" />
      </radialGradient>
    </defs>

    <!-- Arka Plan -->
    <rect width="1200" height="630" fill="url(#og-bg)" />
    <circle cx="600" cy="180" r="460" fill="url(#og-glow)" />

    <!-- Mimari Cerceve -->
    <rect x="44" y="44" width="1112" height="542" rx="32" stroke="rgba(229,169,76,0.22)" stroke-width="1.5" />

    <!-- SM Portal Muhru (Merkez Ust) -->
    <g transform="translate(536, 92) scale(0.25)">
      <path d="M152 68 H360 L444 152 V360 L360 444 H152 L68 360 V152 Z" fill="none" stroke="url(#og-steel)" stroke-width="24" stroke-linejoin="round" />
      <path d="M144 358 V178 L256 276 L368 178 V358" fill="none" stroke="#F8FAFC" stroke-width="50" stroke-linecap="square" stroke-linejoin="miter" />
      <path d="M210 156 L256 112 L302 156 L256 200 Z" fill="url(#og-gold)" />
      <line x1="144" y1="398" x2="368" y2="398" stroke="url(#og-gold)" stroke-width="20" stroke-linecap="round" />
    </g>

    <!-- Wordmark & Rozet -->
    <text x="600" y="276" text-anchor="middle" font-family="'Manrope', system-ui, sans-serif" font-size="48" letter-spacing="-0.03em">
      <tspan fill="#CBD5E1" font-weight="500">Senin</tspan><tspan fill="#FFFFFF" font-weight="800">Markan</tspan>
    </text>
    <text x="600" y="310" text-anchor="middle" fill="#E5A94C" font-family="'Manrope', system-ui, sans-serif" font-size="14" font-weight="700" letter-spacing="0.22em">DİJİTAL ÜRÜN STÜDYOSU</text>

    <!-- Ana Vaat -->
    <text x="600" y="388" text-anchor="middle" fill="#FFFFFF" font-family="'Manrope', system-ui, sans-serif" font-size="33" font-weight="800" letter-spacing="-0.02em">İşletmenize Özel Web Sitesi, Sipariş ve Randevu Sistemi</text>

    <!-- Alt Aciklama -->
    <text x="600" y="434" text-anchor="middle" fill="#CBD5E1" font-family="'Manrope', system-ui, sans-serif" font-size="20" font-weight="500">Mülkiyeti tamamen sizde, platform komisyonlarından bağımsız dijital altyapı.</text>

    <!-- Alt Serit -->
    <g transform="translate(340, 492)">
      <rect width="520" height="44" rx="22" fill="rgba(255,255,255,0.05)" stroke="rgba(229,169,76,0.3)" />
      <text x="260" y="27" text-anchor="middle" fill="#F6D58E" font-family="'Manrope', system-ui, sans-serif" font-size="14" font-weight="700" letter-spacing="0.04em">6 Örnek Sektör Demosu · Şeffaf Kapsam · Ön Analiz</text>
    </g>
  </svg>
  `;

  await sharp(Buffer.from(ogSvgTemplate))
    .resize(1200, 630)
    .png({ quality: 95 })
    .toFile(path.join(PUBLIC_DIR, 'og-image.png'));
  console.log('  ✓ og-image.png (1200x630) oluşturuldu');

  console.log('🎉 [BRAND PIPELINE] Tüm marka türevleri başarıyla üretildi.\n');
}

// Doğrudan çağrıldığında çalıştır
if (process.argv[1]?.endsWith('build-brand.mjs')) {
  buildBrandAssets().catch((err) => {
    console.error('❌ Marka derleme hatası:', err);
    process.exit(1);
  });
}
