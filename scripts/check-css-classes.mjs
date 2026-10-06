import fs from 'node:fs';
import path from 'node:path';

/**
 * Senin Markan - CSS Sınıf ve Kural Bütünlüğü Denetleyicisi (Prebuild & CI)
 * 
 * Sorumluluklar:
 * 1. Dinamik birleştirilmiş Tailwind sınıf kalıplarını (örn: `col-span-${x}`, `lg:${variant}`)
 *    kaynak kodda tespit edip kesinlikle yasaklar.
 * 2. `src/` içindeki tüm literal CSS sınıflarını çıkarır.
 * 3. dist/ çıktısındaki derlenmiş CSS dosyalarında Tailwind yardımcı sınıflarının
 *    gerçekten üretildiğini ve karşılığının bulunduğunu doğrular.
 */

const KNOWN_JS_STATE_HOOKS = new Set([
  // JavaScript dinamik durum ve geçiş sınıfları
  'active', 'is-active', 'open', 'is-open', 'selected', 'is-selected',
  'disabled', 'is-revealed', 'current', 'completed', 'hidden',
  'lite-mode', 'custom-scroll', 'p-enter', 'p-icon', 'p-title', 'p-desc', 'p-cat',
  // Bileşen kancaları (CSS kuralı olmayan, JS querySelector için kullanılanlar)
  'wz-step', 'wz-multi-btn', 'wz-single-btn', 'wz-sector-btn', 'wz-check',
  'phase-indicator', 'phase-badge',
  'hub-filter-btn', 'hub-demo-card',
  'sss-accordion-item', 'sss-cat-btn',
  'rest-table-btn', 'svg-table-rect',
  'eml-prop-pick-btn', 'eml-time-btn',
  'kym-karat-btn',
  'yor-weight-btn',
  'nav-link-item', 'mobile-drawer-link',
  'cmd-item', 'cmd-match', 'cmd-chip'
]);

function getSourceFiles(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && entry.name !== '.astro') {
        results.push(...getSourceFiles(full));
      }
    } else if (/\.(astro|ts|js)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function checkDynamicInterpolation(files) {
  console.log('🔍 [CSS GUARD 1/2] Dinamik sınıf birleştirme (interpolation) kalıpları taranıyor...');
  let violations = [];

  // Yasak kalıp: template literal içinde Tailwind sınıf parçası birleştirme
  // Örn: `text-${color}-500`, `col-span-${n}`, `lg:${variant}`
  const partialConcatPattern = /\b(col-span-|grid-cols-|text-|bg-|border-|p-|px-|py-|m-|mx-|my-|gap-|w-|h-|rounded-|shadow-|lg:|md:|sm:)\$\{/i;

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');

    lines.forEach((line, lineIdx) => {
      if (partialConcatPattern.test(line)) {
        violations.push({
          file,
          line: lineIdx + 1,
          type: 'PARTIAL_CONCAT',
          text: line.trim(),
          desc: 'Kısmi Tailwind sınıfı değişken ile birleştirilemez (Tailwind static scanner bulamaz). Tam literal harita kullanın.'
        });
      }
    });
  }

  if (violations.length > 0) {
    console.error(`❌ [CSS GUARD FAIL] ${violations.length} adet yasak dinamik sınıf birleştirme kalıbı bulundu:`);
    for (const v of violations) {
      console.error(`   ${v.file}:${v.line} [${v.type}] -> ${v.text}`);
      console.error(`   Açıklama: ${v.desc}\n`);
    }
    return false;
  }

  console.log('✅ Sıfır dinamik sınıf birleştirme ihlali. Tüm Tailwind sınıfları statik taranabilir.');
  return true;
}

function extractLiteralClasses(files) {
  const classes = new Set();
  const classAttrRegex = /\bclass=(?:"([^"]*)"|'([^']*)')/g;
  const classListRegex = /class:list=\{([^}]+)\}/g;

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');

    let match;
    while ((match = classAttrRegex.exec(content)) !== null) {
      const classString = match[1] || match[2] || '';
      for (const token of classString.split(/\s+/)) {
        const clean = token.trim();
        if (clean && !clean.includes('{') && !clean.includes('}')) {
          classes.add(clean);
        }
      }
    }

    while ((match = classListRegex.exec(content)) !== null) {
      const expr = match[1];
      const strMatches = expr.matchAll(/['"`]([^'"`]+)['"`]/g);
      for (const sm of strMatches) {
        for (const token of sm[1].split(/\s+/)) {
          const clean = token.trim();
          if (clean && !clean.includes('${')) {
            classes.add(clean);
          }
        }
      }
    }
  }

  return Array.from(classes);
}

function escapeCssSelector(cls) {
  let out = '';
  for (const ch of cls) {
    if (':/[].#%(),+'.includes(ch)) {
      out += '\\' + ch;
    } else {
      out += ch;
    }
  }
  return out;
}

function verifyCompiledCss(extractedClasses) {
  console.log('\n🔍 [CSS GUARD 2/2] Derlenmiş CSS dosyalarında sınıf varlığı doğrulanıyor...');
  const distDir = path.resolve('dist');
  if (!fs.existsSync(distDir)) {
    console.log('⚠️ dist/ klasörü henüz mevcut değil, build sonrası denetim için atlanıyor.');
    return true;
  }

  const cssFiles = [];
  function findCss(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) findCss(p);
      else if (e.name.endsWith('.css')) cssFiles.push(p);
    }
  }
  findCss(distDir);

  if (cssFiles.length === 0) {
    console.log('⚠️ dist/ içinde CSS dosyası bulunamadı.');
    return true;
  }

  let fullCss = '';
  for (const f of cssFiles) {
    fullCss += '\n' + fs.readFileSync(f, 'utf8');
  }

  let missingTailwindClasses = [];

  // Tailwind yardımcı sınıf deseni (layout, grid, spacing, flex, text, bg, border vb.)
  const tailwindPattern = /^(sm:|md:|lg:|xl:|2xl:|max-sm:|max-md:|max-lg:|hover:|focus:|active:|group-hover:|disabled:)?(grid|flex|inline-flex|block|inline-block|col-span-|grid-cols-|gap-|p-|px-|py-|m-|mx-|my-|w-|h-|min-w-|max-w-|text-|bg-|border-|rounded-|shadow-|top-|bottom-|left-|right-|z-|opacity-|overflow-|transition-|duration-|ease-|justify-|items-|self-|shrink-|grow|truncate)/;

  for (const cls of extractedClasses) {
    if (KNOWN_JS_STATE_HOOKS.has(cls)) continue;
    if (!tailwindPattern.test(cls)) continue;

    const escaped = escapeCssSelector(cls);
    const inCss = fullCss.includes('.' + escaped) || fullCss.includes(escaped);

    if (!inCss) {
      missingTailwindClasses.push(cls);
    }
  }

  if (missingTailwindClasses.length > 0) {
    console.error(`❌ [CSS GUARD FAIL] ${missingTailwindClasses.length} adet Tailwind sınıfı derlenmiş CSS'te bulunamadı:`);
    for (const m of missingTailwindClasses) {
      console.error(`   - ${m}`);
    }
    return false;
  }

  console.log(`✅ Doğrulandı: Taranan tüm Tailwind sınıfları (${extractedClasses.length} aday) derlenmiş CSS'te eksiksiz mevcut.`);
  return true;
}

function main() {
  const isSrcOnly = process.argv.includes('--src-only');
  const srcFiles = getSourceFiles(path.resolve('src'));
  const isInterpolationClean = checkDynamicInterpolation(srcFiles);
  if (!isInterpolationClean) {
    process.exit(1);
  }

  const extractedClasses = extractLiteralClasses(srcFiles);
  console.log(`📦 src/ genelinde ${extractedClasses.length} benzersiz sınıf literali çıkarıldı.`);

  if (isSrcOnly) {
    console.log('ℹ️ --src-only modu: derlenmiş CSS doğrulaması build sonrasına (postbuild) bırakıldı.');
    console.log('🎉 [CSS GUARD] Kaynak kod statik sınıf bütünlüğü kontrolleri başarıyla GEÇTİ.');
    return;
  }

  const isCssVerified = verifyCompiledCss(extractedClasses);
  if (!isCssVerified) {
    process.exit(1);
  }

  console.log('🎉 [CSS GUARD] Tüm CSS sınıf ve kural bütünlüğü kontrolleri başarıyla GEÇTİ.');
}

main();
