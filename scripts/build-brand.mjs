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

  // 7. og-image.png (1200x630, Swiss Daylight Paper & Ink)
  const ogSvgTemplate = `
  <svg width="1200" height="630" viewBox="0 0 1200 630" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="1200" height="630" fill="#F6F6F2" />
    <line x1="72" y1="128" x2="1128" y2="128" stroke="#DCDCD5" stroke-width="2" />
    <line x1="72" y1="536" x2="1128" y2="536" stroke="#DCDCD5" stroke-width="2" />

    <!-- SM Portal Muhru -->
    <g transform="translate(72, 48) scale(0.115)">
      <path d="M132 392 V156 L256 268 L380 156 V392" fill="none" stroke="#101113" stroke-width="58" stroke-linecap="square" stroke-linejoin="miter"/>
      <rect x="218" y="88" width="76" height="76" transform="rotate(45 256 126)" fill="#1841D9"/>
      <line x1="104" y1="436" x2="408" y2="436" stroke="#101113" stroke-width="26" stroke-linecap="square"/>
    </g>

    <text x="148" y="90" fill="#101113" font-family="'Manrope', system-ui, sans-serif" font-size="30" letter-spacing="-0.03em">
      <tspan font-weight="500">Senin</tspan><tspan font-weight="800"> Markan</tspan>
    </text>

    <text x="72" y="294" fill="#101113" font-family="'Manrope', system-ui, sans-serif" font-size="64" font-weight="800" letter-spacing="-0.035em">İşletmenize özel web,</text>
    <text x="72" y="370" fill="#101113" font-family="'Manrope', system-ui, sans-serif" font-size="64" font-weight="800" letter-spacing="-0.035em">sipariş ve randevu sistemi.</text>

    <text x="72" y="446" fill="#4F5259" font-family="'Inter', system-ui, sans-serif" font-size="26" font-weight="400">Mülkiyeti tamamen sizde, aracı komisyonu olmadan çalışan dijital altyapı.</text>

    <text x="72" y="582" fill="#1841D9" font-family="'Inter', system-ui, sans-serif" font-size="22" font-weight="600">seninmarkan.vercel.app</text>
    <text x="1128" y="582" text-anchor="end" fill="#4F5259" font-family="'Inter', system-ui, sans-serif" font-size="22" font-weight="500">6 örnek sektör demosu</text>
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
