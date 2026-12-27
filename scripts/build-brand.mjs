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

  // 7. og-image.png (1200x630, Atelier Noir & Brushed Champagne Gold)
  const ogSvgTemplate = `
  <svg width="1200" height="630" viewBox="0 0 1200 630" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="1200" height="630" fill="#080808" />
    <line x1="72" y1="128" x2="1128" y2="128" stroke="#262420" stroke-width="1.5" />
    <line x1="72" y1="536" x2="1128" y2="536" stroke="#262420" stroke-width="1.5" />

    <!-- SM Monogram -->
    <g transform="translate(72, 48) scale(0.95)">
      <rect x="2" y="2" width="60" height="60" rx="12" fill="#111110" stroke="#D4B47C" stroke-opacity="0.48" stroke-width="1.4" />
      <path d="M18 24.5H28.5V28H21.5V31H28.5V39.5H18V36H25V33H18V24.5Z" fill="#F5F2EB" />
      <path d="M33 39.5V24.5H36.6L41 32.8L45.4 24.5H49V39.5H45.5V31L42.1 37.3H39.9L36.5 31V39.5H33Z" fill="#F5F2EB" />
      <rect x="18" y="43.5" width="31" height="1.8" rx="0.9" fill="#D4B47C" />
    </g>

    <text x="150" y="88" fill="#F5F2EB" font-family="'Manrope', system-ui, sans-serif" font-size="28" font-weight="700" letter-spacing="-0.03em">Senin Markan</text>

    <text x="72" y="294" fill="#F5F2EB" font-family="'Manrope', system-ui, sans-serif" font-size="62" font-weight="700" letter-spacing="-0.035em">İşletmenize özel web,</text>
    <text x="72" y="368" fill="#F5F2EB" font-family="'Manrope', system-ui, sans-serif" font-size="62" font-weight="700" letter-spacing="-0.035em">sipariş ve randevu sistemi.</text>

    <text x="72" y="446" fill="#B8B1A6" font-family="'Inter', system-ui, sans-serif" font-size="25" font-weight="400">Mülkiyeti tamamen sizde, aracı komisyonu olmadan çalışan dijital atölye.</text>

    <text x="72" y="582" fill="#D4B47C" font-family="'Inter', system-ui, sans-serif" font-size="22" font-weight="600">seninmarkan.vercel.app</text>
    <text x="1128" y="582" text-anchor="end" fill="#8C857A" font-family="'Inter', system-ui, sans-serif" font-size="22" font-weight="500">6 örnek sektör demosu</text>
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
