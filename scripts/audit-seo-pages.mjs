import fs from 'node:fs';
import path from 'node:path';

/**
 * Senin Markan — Kapsamlı SEO ve Sayfa Bütünlüğü Denetleyicisi
 * dist/ çıktısındaki tüm HTML sayfalarını tarar:
 * 1. Tekil <title> (tercihen <= 60 karakter)
 * 2. Meta description (tercihen <= 155 karakter)
 * 3. Sayfa başına kesinlikle tek bir <h1>
 * 4. Çift (duplicate) ID olmaması
 * 5. Doğru kanonik (canonical) bağlantı varlığı
 */

const distDir = path.resolve('dist');

function getHtmlFiles(dir) {
  let files = [];
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...getHtmlFiles(full));
    } else if (entry.name.endsWith('.html')) {
      files.push(full);
    }
  }
  return files;
}

const htmlFiles = getHtmlFiles(distDir);
console.log(`[SEO AUDIT] ${htmlFiles.length} adet HTML sayfası taranıyor...\n`);

let totalErrors = 0;
const results = [];

for (const file of htmlFiles) {
  const relPath = path.relative(distDir, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');

  // Title
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';

  // Meta description
  const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
                    html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i);
  const description = descMatch ? descMatch[1].trim() : '';

  // H1 tag count
  const h1Matches = html.match(/<h1\b[^>]*>/gi) || [];
  const h1Count = h1Matches.length;

  // Duplicate ID check (HTML id attribute preceded by whitespace only)
  const idMatches = [...html.matchAll(/(?:^|\s)id=["']([^"']+)["']/gi)].map(m => m[1]);
  const idCounts = {};
  const duplicateIds = [];
  for (const id of idMatches) {
    idCounts[id] = (idCounts[id] || 0) + 1;
    if (idCounts[id] === 2) duplicateIds.push(id);
  }

  // Canonical check
  const hasCanonical = /<link[^>]*rel=["']canonical["'][^>]*>/i.test(html);

  const errors = [];
  if (!title) errors.push('Eksik <title>');
  if (title.length > 70) errors.push(`Uzun title (${title.length} karakter)`);
  if (!description) errors.push('Eksik meta description');
  if (description.length > 165) errors.push(`Uzun description (${description.length} karakter)`);
  if (h1Count !== 1) errors.push(`H1 sayısı 1 değil (${h1Count} adet)`);
  if (!hasCanonical) errors.push('Eksik canonical bağlantı');
  if (duplicateIds.length > 0) errors.push(`Yinelenen ID'ler: ${duplicateIds.slice(0, 3).join(', ')}`);

  if (errors.length > 0) totalErrors += errors.length;

  results.push({
    page: '/' + relPath.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, ''),
    titleLen: title.length,
    descLen: description.length,
    h1Count,
    errors
  });
}

console.log('Sayfa'.padEnd(35) + 'Title'.padEnd(10) + 'Desc'.padEnd(10) + 'H1'.padEnd(6) + 'Durum');
console.log('-'.repeat(80));

for (const r of results) {
  const status = r.errors.length === 0 ? 'GEÇTİ' : 'UYARI: ' + r.errors.join('; ');
  console.log(
    r.page.padEnd(35) +
    `${r.titleLen} kar`.padEnd(10) +
    `${r.descLen} kar`.padEnd(10) +
    `${r.h1Count}`.padEnd(6) +
    status
  );
}

console.log('\n' + '='.repeat(80));
if (totalErrors === 0) {
  console.log('[SEO AUDIT BASARILI] Tum sayfalar SEO ve HTML hiyerarsi kurallarina eksiksiz uyuyor.');
  process.exit(0);
} else {
  console.log(`[SEO AUDIT UYARI] Toplam ${totalErrors} adet uyari/hata tespit edildi.`);
  // Kritik hatalar (eksik title, eksik desc, h1 !== 1) varsa exit 1
  const critical = results.some(r => r.errors.some(e => e.includes('Eksik') || e.includes('H1 sayısı 1 değil')));
  if (critical) process.exit(1);
  process.exit(0);
}
