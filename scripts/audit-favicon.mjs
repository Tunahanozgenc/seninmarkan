import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

/**
 * SENİN MARKAN — FAVICON & BRAND ASSET DENETİMİ
 *
 * Kontroller:
 * 1. public/ ve dist/ dosyaları varlığı ve boyut > 0
 * 2. favicon.ico binary analizi: 16, 32, 48px katmanları var ve PNG imzaları geçerli
 * 3. favicon.svg render piksel analizi: 16px ve 32px'te şeffaf/boş değil (> %10 piksel dolu)
 * 4. site.webmanifest içindeki tüm ikonlar mevcut ve geçerli
 * 5. vercel.json CSP & headers kontrolleri
 * 6. sw.js sürümlendirme & önbellek temizleme kontrolü
 */

export async function auditFavicons(dir = 'public') {
  const targetDir = path.resolve(dir);
  console.log(`🔍 [FAVICON AUDIT] Denetim dizini: ${targetDir}`);

  if (!fs.existsSync(targetDir)) {
    throw new Error(`Hedef dizin bulunamadı: ${targetDir}`);
  }

  // 1. Dosya varlık ve boyut kontrolleri
  const requiredFiles = [
    { file: 'favicon.ico', minSize: 1000 },
    { file: 'favicon.svg', minSize: 200 },
    { file: 'apple-touch-icon.png', minSize: 1000 },
    { file: 'icon-192.png', minSize: 1000 },
    { file: 'icon-512.png', minSize: 1000 },
    { file: 'icon-maskable-512.png', minSize: 1000 },
    { file: 'site.webmanifest', minSize: 200 }
  ];

  for (const item of requiredFiles) {
    const p = path.join(targetDir, item.file);
    if (!fs.existsSync(p)) {
      throw new Error(`Eksik dosya: ${item.file}`);
    }
    const stat = fs.statSync(p);
    if (stat.size < item.minSize) {
      throw new Error(`Dosya boyutu çok küçük (${stat.size}B < ${item.minSize}B): ${item.file}`);
    }
    console.log(`  ✓ ${item.file}: ${stat.size}B (geçerli)`);
  }

  // 2. favicon.ico katman analizi
  const icoPath = path.join(targetDir, 'favicon.ico');
  const icoBuf = fs.readFileSync(icoPath);
  const reserved = icoBuf.readUInt16LE(0);
  const type = icoBuf.readUInt16LE(2);
  const count = icoBuf.readUInt16LE(4);

  if (reserved !== 0 || type !== 1 || count < 3) {
    throw new Error(`Geçersiz ICO başlığı: reserved=${reserved}, type=${type}, count=${count}`);
  }

  const foundSizes = new Set();
  for (let i = 0; i < count; i++) {
    const offset = 6 + i * 16;
    const w = icoBuf.readUInt8(offset) || 256;
    const h = icoBuf.readUInt8(offset + 1) || 256;
    const dataSize = icoBuf.readUInt32LE(offset + 8);
    const dataOffset = icoBuf.readUInt32LE(offset + 12);

    if (w === h) foundSizes.add(w);

    // PNG imza kontrolü (0x89 0x50 0x4E 0x47)
    const pngMagic = icoBuf.slice(dataOffset, dataOffset + 4);
    if (pngMagic[0] !== 0x89 || pngMagic[1] !== 0x50 || pngMagic[2] !== 0x4e || pngMagic[3] !== 0x47) {
      throw new Error(`ICO katmanı ${w}x${h} geçerli bir PNG verisi içermiyor!`);
    }

    // Katman piksel kontrolü
    const subPng = icoBuf.slice(dataOffset, dataOffset + dataSize);
    const { data } = await sharp(subPng).raw().toBuffer({ resolveWithObject: true });
    let nonZero = 0;
    for (let p = 0; p < data.length; p += 4) {
      if (data[p + 3] > 10) nonZero++;
    }
    const ratio = nonZero / (w * h);
    if (ratio < 0.1) {
      throw new Error(`ICO katmanı ${w}x${h} şeffaf/boş görünüyor! Doluluk: %${Math.round(ratio * 100)}`);
    }
    console.log(`  ✓ ICO katmanı ${w}x${h}: ${nonZero}/${w * h} piksel dolu (%${Math.round(ratio * 100)})`);
  }

  for (const s of [16, 32, 48]) {
    if (!foundSizes.has(s)) {
      throw new Error(`favicon.ico içinde zorunlu ${s}x${s} katmanı bulunamadı!`);
    }
  }

  // 3. favicon.svg sekme boyutunda piksel render testi
  const svgPath = path.join(targetDir, 'favicon.svg');
  const svgBuf = fs.readFileSync(svgPath);

  for (const tabSize of [16, 32]) {
    const { data } = await sharp(svgBuf).resize(tabSize, tabSize).raw().toBuffer({ resolveWithObject: true });
    let nonZero = 0;
    for (let p = 0; p < data.length; p += 4) {
      if (data[p + 3] > 10) nonZero++;
    }
    const ratio = nonZero / (tabSize * tabSize);
    if (ratio < 0.1) {
      throw new Error(`favicon.svg ${tabSize}x${tabSize} sekme boyutunda boş/şeffaf render ediliyor! Doluluk: %${Math.round(ratio * 100)}`);
    }
    console.log(`  ✓ favicon.svg ${tabSize}x${tabSize} render: ${nonZero}/${tabSize * tabSize} piksel dolu (%${Math.round(ratio * 100)})`);
  }

  // 4. site.webmanifest kontrolleri
  const manifestPath = path.join(targetDir, 'site.webmanifest');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!manifest.icons || manifest.icons.length < 3) {
    throw new Error('site.webmanifest içinde yeterli ikon tanımlı değil!');
  }
  for (const icon of manifest.icons) {
    const iconRel = icon.src.replace(/^\//, '');
    const p = path.join(targetDir, iconRel);
    if (!fs.existsSync(p)) {
      throw new Error(`Manifest ikonu diskte bulunamadı: ${icon.src}`);
    }
  }
  console.log(`  ✓ site.webmanifest ${manifest.icons.length} ikon ile doğrulandı`);

  // 5. vercel.json kontrolleri
  const vercelJsonPath = path.resolve('vercel.json');
  if (fs.existsSync(vercelJsonPath)) {
    const vContent = fs.readFileSync(vercelJsonPath, 'utf8');
    if (!vContent.includes("img-src 'self' data:")) {
      throw new Error("vercel.json CSP'de img-src 'self' data: eksik!");
    }
    console.log('  ✓ vercel.json CSP img-src kuralı doğrulandı');
  }

  // 6. sw.js kontrolleri
  const swPath = path.join(targetDir, 'sw.js');
  if (fs.existsSync(swPath)) {
    const swContent = fs.readFileSync(swPath, 'utf8');
    if (!/CACHE_NAME\s*=\s*['"]seninmarkan-v[2-9]/.test(swContent) && !/CACHE_NAME\s*=\s*['"]seninmarkan-[0-9a-fA-F]{6,}/.test(swContent)) {
      throw new Error('sw.js CACHE_NAME sürümlenmemiş veya eski v1 sürümünde!');
    }
    if (!swContent.includes('keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))')) {
      throw new Error('sw.js eski önbellekleri temizlemiyor!');
    }
    console.log('  ✓ sw.js önbellek sürümü ve temizleme mantığı doğrulandı');
  }

  // 7. dist altındaki tüm HTML sayfalarında <head> ikon ve meta etiketleri kontrolü
  if (dir === 'dist') {
    function findHtmlFiles(currentDir, fileList = []) {
      const items = fs.readdirSync(currentDir);
      for (const item of items) {
        const fullPath = path.join(currentDir, item);
        if (fs.statSync(fullPath).isDirectory()) {
          findHtmlFiles(fullPath, fileList);
        } else if (item.endsWith('.html')) {
          fileList.push(fullPath);
        }
      }
      return fileList;
    }

    const htmlFiles = findHtmlFiles(targetDir);
    let checkedCount = 0;
    for (const hf of htmlFiles) {
      const content = fs.readFileSync(hf, 'utf8');
      const hasIco = content.includes('rel="icon" href="/favicon.ico" sizes="48x48"');
      const hasSvg = content.includes('rel="icon" type="image/svg+xml" href="/favicon.svg?v=');
      const hasApple = content.includes('rel="apple-touch-icon" href="/apple-touch-icon.png"');
      const hasManifest = content.includes('rel="manifest" href="/site.webmanifest"');
      const hasTheme = content.includes('name="theme-color"');

      if (!hasIco || !hasSvg || !hasApple || !hasManifest || !hasTheme) {
        const rel = path.relative(targetDir, hf);
        throw new Error(`${rel} sayfasında zorunlu favicon/manifest/theme-color etiketleri eksik! (${JSON.stringify({ hasIco, hasSvg, hasApple, hasManifest, hasTheme })})`);
      }
      checkedCount++;
    }
    console.log(`  ✓ ${checkedCount} HTML sayfasının <head> bölümünde tüm ikon ve manifest etiketleri eksiksiz doğrulandı`);
  }

  console.log('🎉 [FAVICON AUDIT BAŞARILI] Tüm sekme logoları, ICO katmanları, manifest ikonları ve sayfa etiketleri eksiksiz geçerli!\n');
  return true;
}

if (process.argv[1]?.endsWith('audit-favicon.mjs')) {
  const dir = process.argv[2] || 'public';
  auditFavicons(dir).catch(err => {
    console.error('❌ [FAVICON AUDIT FAIL]', err.message);
    process.exit(1);
  });
}
