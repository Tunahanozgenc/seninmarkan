import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const BRAND_SRC = path.resolve('public/brand-src');
const PUBLIC_DIR = path.resolve('public');

const REQUIRED_SOURCES = [
  'logo-icon.svg',
  'logo-horizontal.svg',
  'logo-stacked.svg',
  'logo-mono-white.svg',
  'logo-mono-black.svg',
  'logo-favicon.svg',
  'logo-app-icon.svg',
  'logo-maskable.svg'
];

const REQUIRED_OUTPUTS = [
  { file: 'favicon.svg' },
  { file: 'favicon.ico' },
  { file: 'apple-touch-icon.png', width: 180, height: 180 },
  { file: 'icon-192.png', width: 192, height: 192 },
  { file: 'icon-512.png', width: 512, height: 512 },
  { file: 'icon-maskable-512.png', width: 512, height: 512 },
  { file: 'og-image.png', width: 1200, height: 630 }
];

async function checkBrandFresh() {
  console.log('🔍 [BRAND GUARD] Marka kaynak ve türev dosyaları doğrulanıyor...');

  // 1. Kaynak dosyalar
  for (const src of REQUIRED_SOURCES) {
    const p = path.join(BRAND_SRC, src);
    if (!fs.existsSync(p)) {
      console.error(`❌ [BRAND GUARD FAIL] Eksik kaynak dosya: public/brand-src/${src}`);
      process.exit(1);
    }
  }

  // 2. Türetilmiş çıktılar & boyut doğrulaması
  for (const item of REQUIRED_OUTPUTS) {
    const p = path.join(PUBLIC_DIR, item.file);
    if (!fs.existsSync(p)) {
      console.error(`❌ [BRAND GUARD FAIL] Eksik marka çıktısı: public/${item.file}`);
      process.exit(1);
    }

    if (item.width && item.height) {
      const meta = await sharp(p).metadata();
      if (meta.width !== item.width || meta.height !== item.height) {
        console.error(`❌ [BRAND GUARD FAIL] Boyut uyuşmazlığı: ${item.file} (Beklenen: ${item.width}x${item.height}, Mevcut: ${meta.width}x${meta.height})`);
        process.exit(1);
      }
    }
  }

  // 3. Astro default icon/rocket kontrolü
  const favContent = fs.readFileSync(path.join(PUBLIC_DIR, 'favicon.svg'), 'utf8');
  if (/rocket/i.test(favContent) || /astro/i.test(favContent)) {
    console.error('❌ [BRAND GUARD FAIL] favicon.svg içinde Astro/Rocket kalıntısı tespit edildi!');
    process.exit(1);
  }

  console.log('✅ [BRAND GUARD] Tüm kaynak ve türetilmiş marka varlıkları taze ve doğrulanmış.\n');
}

checkBrandFresh().catch((err) => {
  console.error(err);
  process.exit(1);
});
