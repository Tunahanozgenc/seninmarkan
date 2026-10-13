import fs from 'fs';
import path from 'path';

/**
 * PROHIBITED CLAIMS AND UNVERIFIED MARKETING SUPERLATIVES
 * Enforces constitutional rules for marketing claims, unverified superlatives,
 * and double-escaped HTML entities in both source and build output.
 */
const PROHIBITED_RULES = [
  { id: 'pct-100', pattern: /%\s?100/i, desc: 'Absolute 100% claim ("%100")' },
  { id: 'fda', pattern: /\bFDA\b/i, desc: 'FDA approval claim' },
  { id: 'sertifika', pattern: /\bsertifika\b/i, desc: 'Unverified certificate claim' },
  { id: 'garanti', pattern: /(?<![a-zçğıöşüA-ZÇĞİÖŞÜ0-9])garanti(?:si|ler|miz|li|siz)?(?![a-zçğıöşüA-ZÇĞİÖŞÜ0-9])/iu, desc: 'Unverified guarantee claim' },
  { id: 'omur-boyu', pattern: /ömür\s*boyu/i, desc: 'Lifetime claim' },
  { id: 'patent', pattern: /\bpatent\b/i, desc: 'Patent claim' },
  { id: 'acisiz', pattern: /\bacısız\b/i, desc: 'Painless medical/cosmetic claim' },
  { id: 'kalici', pattern: /kalıcı\s*sonuç/i, desc: 'Permanent result claim' },
  { id: 'steril', pattern: /\bsteril(ize)?\b/i, desc: 'Sterile environment claim' },
  { id: 'kurulus-yili', pattern: /kuruluş\s*yılı/i, desc: 'Unverified foundation year claim' },
  { id: 'tecrube-yili', pattern: /\b\d+\+?\s*yıl(lık)?\b/i, desc: 'Unverified years claim' },
  { id: 'puan-memnuniyet', pattern: /\b\d(\.\d)?\s*\/\s*5\b|danışman\s*memnuniyeti/i, desc: 'Unverified star/score rating claim' },
  { id: 'canli', pattern: /(?<![a-zçğıöşüA-ZÇĞİÖŞÜ0-9])canl[ıi](?:ya|da|dan|lar|mız)?(?![a-zçğıöşüA-ZÇĞİÖŞÜ0-9])/iu, desc: 'Forbidden "Canlı" claim ("canlı", "canlıya alma", "canlıda", vb.)' },
  { id: 'otomatik', pattern: /(?<![a-zçğıöşüA-ZÇĞİÖŞÜ0-9])otomatik(?![a-zçğıöşüA-ZÇĞİÖŞÜ0-9])/iu, desc: 'Forbidden "Otomatik" claim' },
  { id: 'dogrulanmis', pattern: /(?<![a-zçğıöşüA-ZÇĞİÖŞÜ0-9])(?:doğrulanmış|dogrulanmis)(?![a-zçğıöşüA-ZÇĞİÖŞÜ0-9])/iu, desc: 'Forbidden "Doğrulanmış" claim' },
  { id: 'yayinda', pattern: /(?<![a-zçğıöşüA-ZÇĞİÖŞÜ0-9])(?:yayında|yayinda|yayındasınız|yayindasiniz)(?![a-zçğıöşüA-ZÇĞİÖŞÜ0-9])/iu, desc: 'Forbidden "Yayında" status claim' },
  { id: 'hizli', pattern: /(?<![a-zçğıöşüA-ZÇĞİÖŞÜ0-9])(?:hızlı|hizli)(?![a-zçğıöşüA-ZÇĞİÖŞÜ0-9])/iu, desc: 'Unverified speed claim ("Hızlı")' },
  { id: 'aninda', pattern: /(?<![a-zçğıöşüA-ZÇĞİÖŞÜ0-9])(?:anında|aninda)(?![a-zçğıöşüA-ZÇĞİÖŞÜ0-9])/iu, desc: 'Prohibited immediate "anında" claim' },
  { id: 'sure-vaadi', pattern: /saniyeler\s*içinde|dakikalar\s*içinde|dakika\s*içinde/i, desc: 'Immediate time promise' },
  { id: 'mutlak-sonuc', pattern: /\b(bitiren|sıfırlayan|sıfırlar)\b/i, desc: 'Absolute elimination claim ("bitiren", "sıfırlayan", "sıfırlar")' },
  { id: 'aktif-hizli', pattern: /aktif\s*(&|ve)\s*hızlı/iu, desc: 'Unverified status metric ("Aktif & Hızlı")' },
  { id: 'haritalar-uyumlu', pattern: /(Google\s*Haritalar\s*Uyumlu|Harita(lar)?\s*Uyumlu)/iu, desc: 'Unverified integration claim ("Google Haritalar Uyumlu")' },
  { id: 'destek-7-24', pattern: /7\s*\/\s*24/iu, desc: '7/24 claim (only verified product feature permitted)' },
  { id: 'sifir-veri', pattern: /sıfır\s*veri\s*sızıntısı/i, desc: 'Absolute security claim ("sıfır veri sızıntısı")' },
  { id: 'marka-adlari', pattern: /\b(Hydrafacial|Iyzico|PayTR|Shopier|Stripe|Visa|Mastercard)\b/i, desc: 'Third-party brand name in demo interface' },
  { id: 'unvan-uzm-dr', pattern: /\b(Uzm\.|Dr\.)\b/i, desc: 'Unverified professional title (Uzm., Dr.)' },
  { id: 'cografi-gida', pattern: /(Eski\s+Kars\s+Kaşarı|Kemah\s+(Deri\s+)?Tulum|Trabzon\s+(Yayla\s+)?Tereyağı)/iu, desc: 'Protected geographic indication name' },
  { id: 'hardcoded-tarih', pattern: /\b\d{1,2}\s+(Eki|Kas|Ara|Oca|Şub|Mar|Nis|May|Haz|Tem|Ağu|Eyl)(?![a-zçğıöşüA-ZÇĞİÖŞÜ])/i, desc: 'Hard-coded calendar date in demo' }
];

/**
 * JUSTIFIED ALLOWLISTS WITH DOCUMENTED RATIONALES
 */
const CONTEXT_ALLOWLIST = [
  // 1. SSL Sertifikası (Teknik altyapı gerçeği)
  {
    ruleId: 'sertifika',
    pattern: /SSL\s*(güvenlik\s*)?sertifika/i,
    reason: 'Technical SSL certificate provided with domain/hosting'
  },
  // 2. Garanti Feragatnameleri (Açıkça garanti verilmediğini belirten hukuki metinler)
  {
    ruleId: 'garanti',
    pattern: /garantisi\s*(verilmez|olmadan)/i,
    reason: 'Explicit disclaimer that no rankings or brands are guaranteed'
  },
  // 3. Doğrulanabilir Teknik Performans Cümleleri ("hızlı")
  {
    ruleId: 'hizli',
    pattern: /(hızlı\s*açılan|yüksek\s*hızlı|hızlı\s*çalışan|hızlı\s*sayfa\s*(açılışı|yüklenmesi)|hızlı\s*bulut\s*altyapı|hızlı\s*barındırma|hızlı\s*kod|hızlı\s*arama|hızlı\s*kaydırma|hızlı\s*mimari)/i,
    reason: 'Verifiable technical performance descriptions (Lighthouse / clean code)'
  },
  // 4. Zaman Zarfı Olarak "Anında" (Eylemin gerçekleştiği anı niteleyen teknik bağlam)
  {
    ruleId: 'aninda',
    pattern: /(teslimat|gönderim|ödeme)\s*anında/i,
    reason: 'Temporal event description ("teslimat anında", "gönderim anında")'
  },
  // 5. Ürün Özelliği Olarak 7/24 Randevu Motoru / Takvim
  {
    ruleId: 'destek-7-24',
    pattern: /7\s*\/\s*24\s*(online\s*)?(randevu|rezervasyon|takvim)/i,
    reason: 'Automated 24/7 online calendar booking engine capability'
  },
  // 6. Katalog Yönetiminde "Yayından Kaldırma"
  {
    ruleId: 'yayinda',
    pattern: /yayından\s*kaldırma/i,
    reason: 'Product catalog unpublish feature'
  }
];

const FILE_ALLOWLIST = [
  { filePattern: /capabilities\.ts/, ruleId: 'marka-adlari', reason: 'Feature capability matrix documentation' },
  { filePattern: /capabilities\.ts/, ruleId: 'garanti', reason: 'Documentation of optional SLA terms' },
  { filePattern: /solutions\.ts/, ruleId: 'marka-adlari', reason: 'Supported payment integrations listed in capabilities' },
  { filePattern: /src\/components\/QuoteCalculator\.astro/, ruleId: 'marka-adlari', reason: 'Quote wizard option label' },
  { filePattern: /(src\/pages\/sss|dist\/sss)/, ruleId: 'marka-adlari', reason: 'FAQ explaining third-party payment integration options' },
  { filePattern: /src\/components\/Faq\.astro/, ruleId: 'marka-adlari', reason: 'FAQ explaining third-party payment integration options' },
  { filePattern: /(src\/pages\/paketler|dist\/paketler)/, ruleId: 'marka-adlari', reason: 'Supported payment integrations listed in solution package' },
  { filePattern: /src\/lib\/demo\/dates\.ts/, ruleId: 'hardcoded-tarih', reason: 'Date formatter regex pattern definition' },
  { filePattern: /scripts\/check-content-claims\.mjs/, ruleId: '*', reason: 'Content linter definition file' },
  { filePattern: /scripts\/test-canary-claims\.mjs/, ruleId: '*', reason: 'Canary test suite file' },
  { filePattern: /scratch\//, ruleId: '*', reason: 'Internal audit and scratch scripts' }
];

function isAllowlisted(filePath, ruleId, lineText) {
  const norm = filePath.replace(/\\/g, '/');

  // 1. File-level allowlist
  const fileMatched = FILE_ALLOWLIST.some(item => {
    const fileMatch = item.filePattern.test(norm);
    const ruleMatch = item.ruleId === '*' || item.ruleId === ruleId;
    return fileMatch && ruleMatch;
  });
  if (fileMatched) return true;

  // 2. Context-level allowlist
  if (lineText) {
    const contextMatched = CONTEXT_ALLOWLIST.some(item => {
      return item.ruleId === ruleId && item.pattern.test(lineText);
    });
    if (contextMatched) return true;
  }

  return false;
}

/**
 * Decode HTML entities in attribute values
 */
function decodeEntities(str) {
  if (!str) return '';
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

/**
 * Check DOM attributes in HTML files for double escaping
 */
function checkHtmlAttributes(filePath, htmlContent) {
  let violations = 0;
  // Match img alt, title, meta content, aria-label attributes
  const attrRegex = /(?:alt|title|content|aria-label)\s*=\s*"([^"]*)"|(?:alt|title|content|aria-label)\s*=\s*'([^']*)'/gi;
  let match;

  while ((match = attrRegex.exec(htmlContent)) !== null) {
    const rawVal = match[1] ?? match[2] ?? '';

    // If rawVal contains literal &amp;amp; or &amp;lt;, that is an immediate double-escape
    if (/&amp;amp;|&amp;lt;|&amp;gt;/i.test(rawVal)) {
      console.error(`❌ [DOUBLE ESCAPE VIOLATION] in attribute: ${filePath}`);
      console.error(`   Raw Attribute Value: "${rawVal}"`);
      violations++;
      continue;
    }

    // Decoding once: if it STILL contains &amp; or &lt;, it was double-escaped in the original string
    const decoded = decodeEntities(rawVal);
    if (/&(amp|lt|gt);/i.test(decoded)) {
      console.error(`❌ [DOUBLE ESCAPE IN DECODED DOM] in attribute: ${filePath}`);
      console.error(`   Decoded Value: "${decoded}"`);
      violations++;
    }
  }

  return violations;
}

/**
 * Extract visible text from HTML content by stripping scripts, styles, comments, and tags
 */
function extractVisibleText(htmlContent) {
  return htmlContent
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<svg\b[^<]*(?:(?!<\/svg>)<[^<]*)*<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Core validation routine
 */
export function checkContentClaims(targets = ['src', 'dist']) {
  console.log('🔍 Running Comprehensive Content & Claims Linter...');
  let violations = 0;

  for (const target of targets) {
    if (!fs.existsSync(target)) continue;

    const files = fs.statSync(target).isFile()
      ? [target]
      : fs.readdirSync(target, { recursive: true })
          .map(f => path.join(target, f))
          .filter(f => {
            if (!fs.statSync(f).isFile()) return false;
            const norm = f.replace(/\\/g, '/');
            if (norm.includes('/dist/')) {
              return f.endsWith('.html');
            }
            return /\.(astro|ts|js|html|md)$/.test(f);
          });

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      const isHtml = file.endsWith('.html');

      if (isHtml) {
        // 1. Check HTML attributes for double escape
        violations += checkHtmlAttributes(file, content);

        // 2. Extract visible text and check against claims rules
        const visibleText = extractVisibleText(content);
        // Split into reasonable chunks/sentences to evaluate context
        const chunks = visibleText.split(/[\.\n\r;!?]+/).map(s => s.trim()).filter(Boolean);

        for (const chunk of chunks) {
          for (const rule of PROHIBITED_RULES) {
            if (rule.pattern.test(chunk)) {
              if (isAllowlisted(file, rule.id, chunk)) continue;

              console.error(`❌ [VISIBLE DIST CLAIM VIOLATION] [${rule.id}] ${file}`);
              console.error(`   Rule: ${rule.desc}`);
              console.error(`   Text: "${chunk.slice(0, 120)}..."`);
              violations++;
            }
          }
        }
      } else {
        // Source files (.astro, .ts, .js)
        const sanitized = content
          .replace(/\/\*[\s\S]*?\*\//g, ' ')
          .replace(/<!--[\s\S]*?-->/g, ' ');
        const lines = sanitized.split('\n');

        lines.forEach((line, lineIdx) => {
          const trimmed = line.trim();
          // Skip pure code comments
          if (trimmed.startsWith('//') || trimmed.startsWith('*')) {
            return;
          }
          const codeOnly = trimmed.replace(/\/\/.*$/, '').trim();
          if (!codeOnly) return;

          for (const rule of PROHIBITED_RULES) {
            if (rule.pattern.test(trimmed)) {
              if (isAllowlisted(file, rule.id, trimmed)) continue;

              console.error(`❌ [SOURCE CLAIM VIOLATION] [${rule.id}] ${file}:${lineIdx + 1}`);
              console.error(`   Rule: ${rule.desc}`);
              console.error(`   Line: ${trimmed}`);
              violations++;
            }
          }
        });
      }
    }
  }

  console.log(`Claims Scan Complete. Total Violations: ${violations}`);
  return violations;
}

// CLI Execution
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename ?? '')) {
  const args = process.argv.slice(2);
  const targets = args.length > 0 ? args : ['src', ...(fs.existsSync('dist') ? ['dist'] : [])];
  const violations = checkContentClaims(targets);
  if (violations > 0) {
    process.exit(1);
  } else {
    console.log('✅ Content integrity verified. Zero prohibited claims found.');
  }
}
